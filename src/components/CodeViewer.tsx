import { useState } from 'react';

interface CodeFile {
  path: string;
  language: string;
  description: string;
  code: string;
}

const codeFiles: CodeFile[] = [
  {
    path: 'src/main.ts',
    language: 'typescript',
    description: 'NestJS application bootstrap with security middleware',
    code: `import { NestFactory } from '@nestjs/core';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import * as helmet from 'helmet';
import * as compression from 'compression';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { PrismaExceptionFilter } from './common/filters/prisma-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log', 'debug'],
    bufferLogs: true,
  });

  // ✅ Security Headers
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'"],
        imgSrc: ["'self'", 'data:', 'https://cdn.hinduplatform.com'],
      },
    },
    hsts: { maxAge: 31536000, includeSubDomains: true, preload: true },
    xFrameOptions: { action: 'DENY' },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  }));

  // ✅ Compression
  app.use(compression());

  // ✅ CORS Protection
  app.enableCors({
    origin: process.env.ALLOWED_ORIGINS?.split(',') || ['https://hinduplatform.com'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID', 'X-CSRF-Token'],
  });

  // ✅ API Versioning
  app.enableVersioning({
    type: VersioningType.URI,
    prefix: 'api/v',
    defaultVersion: '1',
  });

  // ✅ Global Prefix
  app.setGlobalPrefix('api');

  // ✅ Global Validation Pipe
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,              // Strip non-whitelisted properties
    forbidNonWhitelisted: true,   // Throw on extra properties
    transform: true,              // Auto-transform to DTO types
    disableErrorMessages: false,
    transformOptions: { enableImplicitConversion: true },
  }));

  // ✅ Global Filters
  app.useGlobalFilters(
    new HttpExceptionFilter(),
    new PrismaExceptionFilter(),
  );

  // ✅ Global Interceptors
  app.useGlobalInterceptors(
    new LoggingInterceptor(),
    new TransformInterceptor(),
  );

  // ✅ Swagger Documentation
  if (process.env.NODE_ENV !== 'production') {
    const config = new DocumentBuilder()
      .setTitle('Global Hindu Community Platform API')
      .setDescription('Enterprise-grade REST API for the Global Hindu Community')
      .setVersion('1.0')
      .addBearerAuth()
      .addTag('Auth', 'Authentication & Authorization')
      .addTag('Users', 'User Management')
      .addTag('Temples', 'Temple Management')
      .addTag('Blogs', 'Blog System')
      .addTag('Festivals', 'Festival & Calendar')
      .addTag('Admin', 'Admin Operations')
      .build();
    const doc = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, doc, {
      swaggerOptions: { persistAuthorization: true },
    });
  }

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(\`🕉️  Hindu Platform API running on port \${port}\`);
  console.log(\`📚 Swagger docs: http://localhost:\${port}/api/docs\`);
}

bootstrap();`,
  },
  {
    path: 'src/modules/auth/auth.service.ts',
    language: 'typescript',
    description: 'Core authentication service with Argon2 and JWT',
    code: `import { Injectable, UnauthorizedException, ForbiddenException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as argon2 from 'argon2';
import { v4 as uuidv4 } from 'uuid';
import { AuthRepository } from './auth.repository';
import { UsersRepository } from '../users/users.repository';
import { RedisService } from '../../services/redis.service';
import { EmailService } from '../../services/email.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { TokenPayload } from './interfaces/token-payload.interface';

@Injectable()
export class AuthService {
  constructor(
    private readonly authRepo: AuthRepository,
    private readonly usersRepo: UsersRepository,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly redisService: RedisService,
    private readonly emailService: EmailService,
  ) {}

  // ✅ REGISTER
  async register(dto: RegisterDto, ipAddress: string) {
    // Check if user exists
    const existing = await this.usersRepo.findByEmail(dto.email);
    if (existing) throw new ConflictException('Email already registered');

    // Hash password with Argon2id (memory-hard)
    const passwordHash = await argon2.hash(dto.password, {
      type: argon2.argon2id,
      memoryCost: 65536,    // 64MB memory
      timeCost: 3,          // 3 iterations
      parallelism: 1,
    });

    // Create user
    const user = await this.usersRepo.create({
      email: dto.email,
      name: dto.name,
      phone: dto.phone,
      passwordHash,
    });

    // Generate OTP & send verification email
    const otp = this.generateOTP();
    await this.redisService.set(
      \`email_verify:\${user.id}\`,
      otp,
      300  // 5 minutes TTL
    );

    await this.emailService.sendVerificationEmail(user.email, user.name, otp);

    return { userId: user.id, message: 'Verification email sent' };
  }

  // ✅ LOGIN
  async login(dto: LoginDto, ipAddress: string, userAgent: string) {
    // Check brute force via Redis
    const failKey = \`login_fails:\${ipAddress}\`;
    const fails = await this.redisService.get(failKey);
    if (fails && parseInt(fails) >= 5) {
      throw new ForbiddenException('Too many failed attempts. Try after 15 minutes.');
    }

    const user = await this.usersRepo.findByEmail(dto.email);
    if (!user) {
      await this.incrementFailCount(failKey);
      throw new UnauthorizedException('Invalid credentials');
    }

    if (user.isBanned) {
      throw new ForbiddenException(\`Account banned: \${user.banReason}\`);
    }

    if (!user.isVerified) {
      throw new ForbiddenException('Please verify your email first');
    }

    // Verify password using Argon2
    const isValid = await argon2.verify(user.passwordHash, dto.password);
    if (!isValid) {
      await this.incrementFailCount(failKey);
      throw new UnauthorizedException('Invalid credentials');
    }

    // Clear fail count on success
    await this.redisService.del(failKey);

    // Detect suspicious login (new device/location)
    await this.detectSuspiciousLogin(user, ipAddress, dto.deviceId);

    // Generate tokens
    const { accessToken, refreshToken } = await this.generateTokenPair(user);

    // Create session
    await this.authRepo.createSession({
      userId: user.id,
      refreshToken: await argon2.hash(refreshToken),
      deviceId: dto.deviceId,
      deviceName: dto.deviceName,
      ipAddress,
      userAgent,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    });

    // Update last login
    await this.usersRepo.updateLastLogin(user.id);

    return {
      accessToken,
      refreshToken,
      expiresIn: 900,        // 15 minutes
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    };
  }

  // ✅ REFRESH TOKEN
  async refreshToken(token: string, sessionId: string) {
    const session = await this.authRepo.findSession(sessionId);
    if (!session || !session.isActive) {
      throw new UnauthorizedException('Invalid session');
    }

    // Verify refresh token against stored hash
    const isValid = await argon2.verify(session.refreshToken, token);
    if (!isValid) {
      // Possible token theft — invalidate all sessions
      await this.authRepo.revokeAllUserSessions(session.userId);
      throw new UnauthorizedException('Security alert: All sessions revoked');
    }

    const user = await this.usersRepo.findById(session.userId);
    if (!user || !user.isActive) {
      throw new UnauthorizedException('User not found or inactive');
    }

    // Token rotation — generate new pair
    const { accessToken, refreshToken: newRefreshToken } = await this.generateTokenPair(user);

    // Update session with new token hash
    await this.authRepo.updateSessionToken(
      sessionId,
      await argon2.hash(newRefreshToken)
    );

    return { accessToken, refreshToken: newRefreshToken, expiresIn: 900 };
  }

  // ✅ GENERATE TOKEN PAIR
  private async generateTokenPair(user: any) {
    const jti = uuidv4(); // Unique JWT ID

    const payload: TokenPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      jti,
    };

    const accessToken = this.jwtService.sign(payload, {
      secret: this.configService.get('JWT_ACCESS_SECRET'),
      expiresIn: '15m',
      algorithm: 'RS256',
    });

    const refreshToken = this.jwtService.sign(
      { sub: user.id, jti },
      {
        secret: this.configService.get('JWT_REFRESH_SECRET'),
        expiresIn: '7d',
        algorithm: 'RS256',
      }
    );

    return { accessToken, refreshToken };
  }

  private generateOTP(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  private async incrementFailCount(key: string) {
    await this.redisService.incr(key);
    await this.redisService.expire(key, 900); // 15 min window
  }

  private async detectSuspiciousLogin(user: any, ip: string, deviceId?: string) {
    const lastSession = await this.authRepo.getLastSession(user.id);
    if (lastSession && lastSession.ipAddress !== ip && lastSession.deviceId !== deviceId) {
      // Send security alert email
      await this.emailService.sendSecurityAlert(user.email, user.name, {
        newIp: ip, previousIp: lastSession.ipAddress,
        timestamp: new Date().toISOString(),
      });
    }
  }
}`,
  },
  {
    path: 'src/modules/auth/guards/jwt-auth.guard.ts',
    language: 'typescript',
    description: 'JWT authentication guard with token blacklist check',
    code: `import { Injectable, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { IS_PUBLIC_KEY } from '../../common/decorators/public.decorator';
import { RedisService } from '../../services/redis.service';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(
    private reflector: Reflector,
    private jwtService: JwtService,
    private redisService: RedisService,
  ) {
    super();
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // Check if route is marked as public
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest();
    const token = this.extractToken(request);

    if (!token) {
      throw new UnauthorizedException('No access token provided');
    }

    try {
      const payload = this.jwtService.verify(token, {
        secret: process.env.JWT_ACCESS_SECRET,
        algorithms: ['RS256'],
      });

      // Check token blacklist in Redis (for logged-out tokens)
      const isBlacklisted = await this.redisService.get(\`blacklist:\${payload.jti}\`);
      if (isBlacklisted) {
        throw new UnauthorizedException('Token has been revoked');
      }

      request.user = payload;
      return true;
    } catch (error) {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }

  private extractToken(request: any): string | null {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : null;
  }
}`,
  },
  {
    path: 'src/common/guards/roles.guard.ts',
    language: 'typescript',
    description: 'Role-based access control guard',
    code: `import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest();

    if (!user) {
      throw new ForbiddenException('Authentication required');
    }

    // SUPER_ADMIN has access to everything
    if (user.role === UserRole.SUPER_ADMIN) return true;

    const hasRole = requiredRoles.some((role) => user.role === role);

    if (!hasRole) {
      throw new ForbiddenException(
        \`Access denied. Required roles: \${requiredRoles.join(', ')}\`
      );
    }

    return true;
  }
}`,
  },
  {
    path: 'src/modules/temples/temples.service.ts',
    language: 'typescript',
    description: 'Temple service with geo-search and Elasticsearch',
    code: `import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { ElasticsearchService } from '../../services/elasticsearch.service';
import { RedisService } from '../../services/redis.service';
import { StorageService } from '../../services/storage.service';
import { CreateTempleDto } from './dto/create-temple.dto';
import { SearchTemplesDto } from './dto/search-temples.dto';
import { NearbyTemplesDto } from './dto/nearby-temples.dto';

@Injectable()
export class TemplesService {
  private readonly CACHE_TTL = 3600; // 1 hour

  constructor(
    private readonly prisma: PrismaService,
    private readonly elasticsearch: ElasticsearchService,
    private readonly redis: RedisService,
    private readonly storage: StorageService,
  ) {}

  // ✅ CREATE TEMPLE
  async create(dto: CreateTempleDto, userId: string) {
    const temple = await this.prisma.temple.create({
      data: {
        ...dto,
        slug: this.generateSlug(dto.name),
        submittedBy: userId,
        status: 'PENDING',
      },
      include: { submitter: { select: { id: true, name: true } } },
    });

    // Index in Elasticsearch for search
    await this.elasticsearch.indexDocument('temples', temple.id, {
      id: temple.id,
      name: temple.name,
      description: temple.description,
      deity: temple.deity,
      address: temple.address,
      location: {
        lat: temple.latitude,
        lon: temple.longitude,
      },
      status: temple.status,
    });

    return temple;
  }

  // ✅ SEARCH TEMPLES (Elasticsearch)
  async search(dto: SearchTemplesDto) {
    const { query, page = 1, limit = 20, categoryId, countryId } = dto;

    const esQuery = {
      index: 'temples',
      body: {
        query: {
          bool: {
            must: [
              query ? { multi_match: { query, fields: ['name^3', 'description', 'deity', 'address'] } }
                    : { match_all: {} },
              { term: { status: 'APPROVED' } },
            ],
            filter: [
              ...(categoryId ? [{ term: { categoryId } }] : []),
              ...(countryId ? [{ term: { 'country.id': countryId } }] : []),
            ],
          },
        },
        suggest: {
          nameSuggest: {
            prefix: query || '',
            completion: { field: 'name.suggest', size: 5 },
          },
        },
        from: (page - 1) * limit,
        size: limit,
      },
    };

    const results = await this.elasticsearch.search(esQuery);
    return {
      temples: results.hits.hits.map((h: any) => h._source),
      total: results.hits.total.value,
      suggestions: results.suggest?.nameSuggest?.[0]?.options?.map((o: any) => o.text) || [],
    };
  }

  // ✅ NEARBY TEMPLES (Geo-distance query)
  async findNearby(dto: NearbyTemplesDto) {
    const { lat, lng, radiusKm = 50, page = 1, limit = 20 } = dto;

    // Try Redis cache first
    const cacheKey = \`nearby:\${lat}:\${lng}:\${radiusKm}:\${page}\`;
    const cached = await this.redis.get(cacheKey);
    if (cached) return JSON.parse(cached);

    const results = await this.elasticsearch.search({
      index: 'temples',
      body: {
        query: {
          bool: {
            must: [{ term: { status: 'APPROVED' } }],
            filter: [{
              geo_distance: {
                distance: \`\${radiusKm}km\`,
                location: { lat, lon: lng },
              },
            }],
          },
        },
        sort: [{
          _geo_distance: {
            location: { lat, lon: lng },
            order: 'asc',
            unit: 'km',
          },
        }],
        from: (page - 1) * limit,
        size: limit,
      },
    });

    const temples = results.hits.hits.map((h: any) => ({
      ...h._source,
      distance: \`\${h.sort?.[0]?.toFixed(1)}km\`,
    }));

    // Cache for 30 minutes
    await this.redis.set(cacheKey, JSON.stringify({ temples, total: results.hits.total.value }), 1800);

    return { temples, total: results.hits.total.value };
  }

  // ✅ APPROVE TEMPLE (Admin)
  async approve(templeId: string, adminId: string, notes?: string) {
    const temple = await this.prisma.temple.findUnique({ where: { id: templeId } });
    if (!temple) throw new NotFoundException('Temple not found');

    await this.prisma.temple.update({
      where: { id: templeId },
      data: { status: 'APPROVED', approvedBy: adminId },
    });

    // Update Elasticsearch index
    await this.elasticsearch.updateDocument('temples', templeId, { status: 'APPROVED' });

    // Notify submitter
    // await this.notificationsService.notify(temple.submittedBy, 'TEMPLE_APPROVED', {...});

    return { message: 'Temple approved successfully' };
  }

  private generateSlug(name: string): string {
    return name.toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .replace(/\s+/g, '-')
      .substring(0, 100) + '-' + Date.now();
  }
}`,
  },
  {
    path: 'src/services/redis.service.ts',
    language: 'typescript',
    description: 'Redis service for caching, sessions, and queues',
    code: `import { Injectable, OnModuleDestroy, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, RedisClientType } from 'redis';

@Injectable()
export class RedisService implements OnModuleDestroy {
  private client: RedisClientType;
  private readonly logger = new Logger(RedisService.name);

  constructor(private configService: ConfigService) {
    this.client = createClient({
      socket: {
        host: this.configService.get('REDIS_HOST', 'localhost'),
        port: this.configService.get<number>('REDIS_PORT', 6379),
        tls: this.configService.get('NODE_ENV') === 'production',
      },
      password: this.configService.get('REDIS_PASSWORD'),
      database: 0,
    });

    this.client.on('error', (err) => this.logger.error('Redis error:', err));
    this.client.on('connect', () => this.logger.log('Redis connected ✅'));
    this.client.connect();
  }

  async get(key: string): Promise<string | null> {
    return this.client.get(key);
  }

  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    if (ttlSeconds) {
      await this.client.setEx(key, ttlSeconds, value);
    } else {
      await this.client.set(key, value);
    }
  }

  async del(key: string): Promise<void> {
    await this.client.del(key);
  }

  async incr(key: string): Promise<number> {
    return this.client.incr(key);
  }

  async expire(key: string, seconds: number): Promise<void> {
    await this.client.expire(key, seconds);
  }

  // Rate limiting helper
  async checkRateLimit(key: string, limit: number, windowMs: number): Promise<{
    allowed: boolean; remaining: number; resetTime: number;
  }> {
    const now = Date.now();
    const window = Math.floor(now / windowMs);
    const rateKey = \`rate:\${key}:\${window}\`;

    const current = await this.incr(rateKey);
    if (current === 1) {
      await this.expire(rateKey, Math.ceil(windowMs / 1000));
    }

    return {
      allowed: current <= limit,
      remaining: Math.max(0, limit - current),
      resetTime: (window + 1) * windowMs,
    };
  }

  // Cache-aside pattern
  async getOrSet<T>(key: string, fetcher: () => Promise<T>, ttl: number): Promise<T> {
    const cached = await this.get(key);
    if (cached) return JSON.parse(cached) as T;

    const data = await fetcher();
    await this.set(key, JSON.stringify(data), ttl);
    return data;
  }

  // Leaderboard via sorted sets
  async updateLeaderboard(userId: string, points: number): Promise<void> {
    await this.client.zAdd('global_leaderboard', [{ score: points, value: userId }]);
  }

  async getLeaderboard(start: number, end: number) {
    return this.client.zRangeWithScores('global_leaderboard', start, end, { REV: true });
  }

  async onModuleDestroy() {
    await this.client.quit();
  }
}`,
  },
  {
    path: 'src/common/interceptors/transform.interceptor.ts',
    language: 'typescript',
    description: 'Response transformer for consistent API format',
    code: `import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { v4 as uuidv4 } from 'uuid';

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
  timestamp: string;
  requestId: string;
}

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, ApiResponse<T>> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<ApiResponse<T>> {
    const request = context.switchToHttp().getRequest();
    const requestId = request.headers['x-request-id'] || uuidv4();

    // Attach request ID to response headers
    context.switchToHttp().getResponse().setHeader('X-Request-ID', requestId);

    return next.handle().pipe(
      map((data) => {
        const response: ApiResponse<T> = {
          success: true,
          timestamp: new Date().toISOString(),
          requestId,
        };

        if (data && typeof data === 'object' && 'message' in data && 'data' in data) {
          response.message = data.message;
          response.data = data.data;
          if (data.meta) response.meta = data.meta;
        } else {
          response.data = data;
        }

        return response;
      }),
    );
  }
}`,
  },
  {
    path: 'src/common/filters/http-exception.filter.ts',
    language: 'typescript',
    description: 'Global HTTP exception filter with structured error responses',
    code: `import {
  ExceptionFilter, Catch, ArgumentsHost,
  HttpException, HttpStatus, Logger
} from '@nestjs/common';
import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const statusCode = exception.getStatus();
    const exceptionResponse = exception.getResponse();
    const requestId = request.headers['x-request-id'] as string || uuidv4();

    let errorCode = 'HTTP_ERROR';
    let message = 'An error occurred';
    let errors: any[] = [];

    if (typeof exceptionResponse === 'string') {
      message = exceptionResponse;
    } else if (typeof exceptionResponse === 'object') {
      const resp = exceptionResponse as any;
      message = resp.message || message;
      errorCode = resp.error || this.getErrorCode(statusCode);

      // Handle class-validator errors
      if (Array.isArray(resp.message)) {
        errors = resp.message.map((msg: string) => {
          const [field, ...rest] = msg.split(' ');
          return { field, message: rest.join(' ') || msg };
        });
        message = 'Validation failed';
        errorCode = 'VALIDATION_ERROR';
      }
    }

    // Log security-relevant errors
    if (statusCode === 401 || statusCode === 403) {
      this.logger.warn(\`Security event: \${statusCode} from \${request.ip} — \${request.url}\`);
    }

    if (statusCode >= 500) {
      this.logger.error(\`Server error: \${message}\`, exception.stack);
    }

    const errorResponse = {
      success: false,
      statusCode,
      error: errorCode,
      message,
      ...(errors.length > 0 && { errors }),
      timestamp: new Date().toISOString(),
      requestId,
      path: request.url,
    };

    response.status(statusCode).json(errorResponse);
  }

  private getErrorCode(status: number): string {
    const codes: Record<number, string> = {
      400: 'BAD_REQUEST', 401: 'UNAUTHORIZED', 403: 'FORBIDDEN',
      404: 'NOT_FOUND', 409: 'CONFLICT', 422: 'UNPROCESSABLE_ENTITY',
      429: 'RATE_LIMITED', 500: 'INTERNAL_ERROR', 503: 'SERVICE_UNAVAILABLE',
    };
    return codes[status] || 'UNKNOWN_ERROR';
  }
}`,
  },
  {
    path: 'src/modules/auth/dto/register.dto.ts',
    language: 'typescript',
    description: 'Registration DTO with comprehensive validation',
    code: `import {
  IsEmail, IsString, IsOptional, MinLength,
  MaxLength, Matches, IsPhoneNumber, IsNotEmpty
} from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ example: 'ram.sharma@example.com', description: 'Valid email address' })
  @IsEmail({}, { message: 'Please provide a valid email address' })
  @Transform(({ value }) => value?.toLowerCase().trim())
  @MaxLength(255)
  email: string;

  @ApiProperty({ example: 'Ram Sharma', description: 'Full display name' })
  @IsString()
  @IsNotEmpty()
  @MinLength(2, { message: 'Name must be at least 2 characters' })
  @MaxLength(100, { message: 'Name cannot exceed 100 characters' })
  @Matches(/^[a-zA-Z\s'-]+$/, { message: 'Name can only contain letters, spaces, hyphens, apostrophes' })
  @Transform(({ value }) => value?.trim())
  name: string;

  @ApiProperty({
    example: 'SecurePass@123',
    description: 'Password: min 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char'
  })
  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters' })
  @MaxLength(128, { message: 'Password cannot exceed 128 characters' })
  @Matches(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
    { message: 'Password must contain uppercase, lowercase, number, and special character' }
  )
  password: string;

  @ApiPropertyOptional({ example: '+919876543210' })
  @IsOptional()
  @IsPhoneNumber(undefined, { message: 'Invalid phone number format' })
  phone?: string;
}`,
  },
];

const languageColors: Record<string, string> = {
  typescript: 'text-blue-400',
  javascript: 'text-yellow-400',
  json: 'text-green-400',
  yaml: 'text-orange-400',
};

export default function CodeViewer() {
  const [selectedFile, setSelectedFile] = useState<CodeFile>(codeFiles[0]);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(selectedFile.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const syntaxHighlight = (code: string) => {
    return code
      .replace(/\/\/.+/g, '<span class="text-gray-500 italic">$&</span>')
      .replace(/('[\w\s@./:-]*'|"[\w\s@./:-]*")/g, '<span class="text-yellow-300">$&</span>')
      .replace(/\b(import|export|from|const|let|var|function|class|interface|type|enum|extends|implements|return|if|else|new|await|async|try|catch|throw|private|public|protected|readonly|static|abstract|override)\b/g, '<span class="text-purple-400">$&</span>')
      .replace(/\b(Injectable|Controller|Module|Service|Guard|Interceptor|Filter|Pipe|Decorator|Get|Post|Put|Delete|Patch|Body|Param|Query|Req|Res|Headers|UseGuards|UseInterceptors|ApiProperty|ApiTags|ApiBearerAuth)\b/g, '<span class="text-orange-300">$&</span>')
      .replace(/\b(true|false|null|undefined|void|string|number|boolean|any|never|unknown)\b/g, '<span class="text-cyan-400">$&</span>');
  };

  return (
    <div className="p-6 space-y-4 h-full">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white mb-1">Source Code Reference</h2>
          <p className="text-gray-400 text-sm">Key implementation files for the platform</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <span className="px-2 py-1 bg-gray-800 rounded">TypeScript</span>
          <span className="px-2 py-1 bg-gray-800 rounded">NestJS</span>
          <span className="px-2 py-1 bg-gray-800 rounded">Prisma</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4" style={{ height: 'calc(100vh - 200px)' }}>
        {/* File Tree */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden flex flex-col">
          <div className="p-3 border-b border-gray-700 text-xs text-gray-400 uppercase font-medium">
            📁 Source Files
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {codeFiles.map((file) => (
              <button
                key={file.path}
                onClick={() => setSelectedFile(file)}
                className={`w-full text-left p-2.5 rounded-lg transition-all ${
                  selectedFile.path === file.path
                    ? 'bg-orange-500/20 border border-orange-500/40'
                    : 'hover:bg-gray-800 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm">📄</span>
                  <span className={`text-xs font-mono font-medium ${languageColors[file.language] || 'text-gray-300'}`}>
                    {file.path.split('/').pop()}
                  </span>
                </div>
                <div className="text-xs text-gray-600 pl-5 truncate">{file.description}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Code Editor */}
        <div className="lg:col-span-3 bg-gray-900 border border-gray-800 rounded-xl overflow-hidden flex flex-col">
          {/* Editor Header */}
          <div className="flex items-center justify-between p-3 border-b border-gray-700 bg-gray-800">
            <div className="flex items-center gap-3">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
              </div>
              <code className="text-xs text-gray-300 font-mono">{selectedFile.path}</code>
              <span className={`text-xs px-2 py-0.5 rounded bg-gray-700 ${languageColors[selectedFile.language]}`}>
                {selectedFile.language}
              </span>
            </div>
            <button
              onClick={handleCopy}
              className="flex items-center gap-2 text-xs text-gray-400 hover:text-white px-3 py-1.5 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
            >
              {copied ? '✅ Copied!' : '📋 Copy'}
            </button>
          </div>

          {/* Description */}
          <div className="px-4 py-2 border-b border-gray-800 bg-gray-900/50">
            <p className="text-xs text-gray-500">{selectedFile.description}</p>
          </div>

          {/* Code */}
          <div className="flex-1 overflow-auto">
            <div className="flex">
              {/* Line Numbers */}
              <div className="flex-shrink-0 select-none bg-gray-950 border-r border-gray-800 px-3 py-4">
                {selectedFile.code.split('\n').map((_, i) => (
                  <div key={i} className="text-xs text-gray-700 font-mono leading-relaxed text-right">
                    {i + 1}
                  </div>
                ))}
              </div>
              {/* Code Content */}
              <pre className="flex-1 p-4 text-xs font-mono leading-relaxed overflow-x-auto bg-gray-950">
                {selectedFile.code.split('\n').map((line, i) => (
                  <div key={i} className="hover:bg-gray-900/50">
                    <span
                      className="text-gray-300"
                      dangerouslySetInnerHTML={{ __html: syntaxHighlight(line) || '\u00A0' }}
                    />
                  </div>
                ))}
              </pre>
            </div>
          </div>

          {/* Status Bar */}
          <div className="flex items-center gap-4 px-4 py-1.5 border-t border-gray-800 bg-gray-800 text-xs text-gray-500">
            <span>{selectedFile.code.split('\n').length} lines</span>
            <span>{selectedFile.code.length} chars</span>
            <span className="capitalize">{selectedFile.language}</span>
            <span className="ml-auto text-green-400">✓ No errors</span>
          </div>
        </div>
      </div>
    </div>
  );
}
