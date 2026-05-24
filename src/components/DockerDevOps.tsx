import { useState } from 'react';

const dockerCompose = `version: '3.9'

services:
  # =============================================
  # NestJS API Application
  # =============================================
  api:
    build:
      context: .
      dockerfile: Dockerfile
      target: production
    container_name: hindu_platform_api
    restart: unless-stopped
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgresql://\${DB_USER}:\${DB_PASS}@postgres:5432/hindu_platform
      - REDIS_HOST=redis
      - REDIS_PORT=6379
      - ELASTICSEARCH_URL=http://elasticsearch:9200
      - JWT_ACCESS_SECRET=\${JWT_ACCESS_SECRET}
      - JWT_REFRESH_SECRET=\${JWT_REFRESH_SECRET}
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
      elasticsearch:
        condition: service_healthy
    networks:
      - hindu_network
    volumes:
      - ./logs:/app/logs
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/api/v1/health"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 40s

  # =============================================
  # PostgreSQL Database
  # =============================================
  postgres:
    image: postgres:16-alpine
    container_name: hindu_postgres
    restart: unless-stopped
    environment:
      POSTGRES_DB: hindu_platform
      POSTGRES_USER: \${DB_USER}
      POSTGRES_PASSWORD: \${DB_PASS}
      POSTGRES_INITDB_ARGS: "--encoding=UTF8"
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./init.sql:/docker-entrypoint-initdb.d/init.sql
    networks:
      - hindu_network
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U \${DB_USER} -d hindu_platform"]
      interval: 10s
      timeout: 5s
      retries: 5
    command:
      - "postgres"
      - "-c" 
      - "max_connections=200"
      - "-c"
      - "shared_buffers=256MB"
      - "-c"
      - "ssl=on"

  # =============================================
  # Redis Cache & Queue
  # =============================================
  redis:
    image: redis:7-alpine
    container_name: hindu_redis
    restart: unless-stopped
    ports:
      - "6379:6379"
    command: >
      redis-server
      --requirepass \${REDIS_PASSWORD}
      --maxmemory 512mb
      --maxmemory-policy allkeys-lru
      --save 60 1000
      --appendonly yes
    volumes:
      - redis_data:/data
    networks:
      - hindu_network
    healthcheck:
      test: ["CMD", "redis-cli", "--no-auth-warning", "-a", "\${REDIS_PASSWORD}", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5

  # =============================================
  # Elasticsearch
  # =============================================
  elasticsearch:
    image: elasticsearch:8.11.0
    container_name: hindu_elasticsearch
    restart: unless-stopped
    environment:
      - discovery.type=single-node
      - xpack.security.enabled=false
      - "ES_JAVA_OPTS=-Xms1g -Xmx1g"
    ports:
      - "9200:9200"
    volumes:
      - es_data:/usr/share/elasticsearch/data
    networks:
      - hindu_network
    healthcheck:
      test: ["CMD-SHELL", "curl -s http://localhost:9200/_cluster/health"]
      interval: 30s
      timeout: 10s
      retries: 5

  # =============================================
  # Nginx Reverse Proxy
  # =============================================
  nginx:
    image: nginx:alpine
    container_name: hindu_nginx
    restart: unless-stopped
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf:ro
      - ./nginx/ssl:/etc/nginx/ssl:ro
      - nginx_cache:/var/cache/nginx
    depends_on:
      - api
    networks:
      - hindu_network

  # =============================================
  # Redis Commander (Admin UI - Dev only)
  # =============================================
  redis-commander:
    image: rediscommander/redis-commander:latest
    container_name: hindu_redis_ui
    restart: unless-stopped
    environment:
      - REDIS_HOSTS=local:redis:6379:0:\${REDIS_PASSWORD}
    ports:
      - "8081:8081"
    depends_on:
      - redis
    networks:
      - hindu_network
    profiles: ["dev"]

networks:
  hindu_network:
    driver: bridge
    ipam:
      config:
        - subnet: 172.20.0.0/16

volumes:
  postgres_data:
    driver: local
  redis_data:
    driver: local
  es_data:
    driver: local
  nginx_cache:
    driver: local`;

const dockerfile = `# =============================================
# Multi-stage Dockerfile — Production Optimized
# =============================================

# Stage 1: Dependencies
FROM node:20-alpine AS deps
RUN apk add --no-cache libc6-compat openssl
WORKDIR /app

COPY package*.json ./
COPY prisma ./prisma/

RUN npm ci --only=production
RUN npx prisma generate

# Stage 2: Builder
FROM node:20-alpine AS builder
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
COPY --from=deps /app/node_modules ./node_modules

RUN npm run build
RUN npm prune --production

# Stage 3: Production Runner
FROM node:20-alpine AS production

# Security: Run as non-root user
RUN addgroup --system --gid 1001 nestjs
RUN adduser --system --uid 1001 nestjs

WORKDIR /app

# Copy built artifacts
COPY --from=builder --chown=nestjs:nestjs /app/dist ./dist
COPY --from=builder --chown=nestjs:nestjs /app/node_modules ./node_modules
COPY --from=builder --chown=nestjs:nestjs /app/prisma ./prisma
COPY --from=builder --chown=nestjs:nestjs /app/package.json ./package.json

# Security hardening
RUN apk add --no-cache dumb-init curl
RUN chmod -R 750 /app && chown -R nestjs:nestjs /app

USER nestjs

EXPOSE 3000

ENV NODE_ENV=production
ENV PORT=3000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD curl -f http://localhost:3000/api/v1/health || exit 1

# Use dumb-init to handle signals properly
ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "dist/main.js"]`;

const nginxConf = `# =============================================
# Nginx — Production Configuration
# =============================================

user nginx;
worker_processes auto;
error_log /var/log/nginx/error.log warn;
pid /var/run/nginx.pid;

events {
    worker_connections 2048;
    use epoll;
    multi_accept on;
}

http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;

    # ✅ Security Headers
    add_header X-Frame-Options "DENY" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Permissions-Policy "geolocation=(), camera=(), microphone=()" always;
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;
    server_tokens off;

    # ✅ Rate Limiting Zones
    limit_req_zone $binary_remote_addr zone=api_limit:10m rate=100r/m;
    limit_req_zone $binary_remote_addr zone=auth_limit:10m rate=5r/m;
    limit_conn_zone $binary_remote_addr zone=conn_limit:10m;

    # ✅ Logging
    log_format main '$remote_addr - $remote_user [$time_local] '
                    '"$request" $status $body_bytes_sent '
                    '"$http_referer" "$http_user_agent" '
                    'rt=$request_time uct="$upstream_connect_time"';
    access_log /var/log/nginx/access.log main;

    # ✅ Performance
    sendfile on;
    tcp_nopush on;
    tcp_nodelay on;
    keepalive_timeout 65;
    gzip on;
    gzip_types text/plain application/json application/javascript text/css;

    # ✅ Upstream
    upstream nestjs_api {
        least_conn;
        server api:3000 max_fails=3 fail_timeout=30s;
        keepalive 32;
    }

    # ✅ HTTP → HTTPS Redirect
    server {
        listen 80;
        server_name api.hinduplatform.com;
        return 301 https://$server_name$request_uri;
    }

    # ✅ Main HTTPS Server
    server {
        listen 443 ssl http2;
        server_name api.hinduplatform.com;

        # SSL Configuration
        ssl_certificate /etc/nginx/ssl/cert.pem;
        ssl_certificate_key /etc/nginx/ssl/key.pem;
        ssl_protocols TLSv1.2 TLSv1.3;
        ssl_ciphers ECDHE-RSA-AES256-GCM-SHA384:ECDHE-RSA-AES128-GCM-SHA256;
        ssl_session_cache shared:SSL:10m;
        ssl_session_timeout 1d;
        ssl_session_tickets off;

        # Request size limit
        client_max_body_size 10M;
        client_body_timeout 30s;
        client_header_timeout 30s;

        # ✅ API Routes with rate limiting
        location /api/ {
            limit_req zone=api_limit burst=20 nodelay;
            limit_conn conn_limit 20;

            proxy_pass http://nestjs_api;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            proxy_cache_bypass $http_upgrade;
            proxy_read_timeout 60s;
        }

        # ✅ Auth routes — stricter rate limit
        location /api/v1/auth/ {
            limit_req zone=auth_limit burst=3 nodelay;
            proxy_pass http://nestjs_api;
            proxy_set_header X-Real-IP $remote_addr;
        }
    }
}`;

const githubActions = `# =============================================
# GitHub Actions — CI/CD Pipeline
# =============================================

name: Hindu Platform CI/CD

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

env:
  REGISTRY: ghcr.io
  IMAGE_NAME: \${{ github.repository }}

jobs:
  # ============= SECURITY SCAN =============
  security-scan:
    name: Security Audit
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      - name: Install dependencies
        run: npm ci
      - name: Run npm audit
        run: npm audit --audit-level=high
      - name: Run Snyk security scan
        uses: snyk/actions/node@master
        env:
          SNYK_TOKEN: \${{ secrets.SNYK_TOKEN }}

  # ============= TEST =============
  test:
    name: Unit & Integration Tests
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16-alpine
        env:
          POSTGRES_DB: hindu_test
          POSTGRES_USER: test
          POSTGRES_PASSWORD: test123
        ports: ['5432:5432']
      redis:
        image: redis:7-alpine
        ports: ['6379:6379']
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      - name: Install dependencies
        run: npm ci
      - name: Run Prisma migrations
        run: npx prisma migrate deploy
        env:
          DATABASE_URL: postgresql://test:test123@localhost:5432/hindu_test
      - name: Run tests
        run: npm run test:cov
        env:
          DATABASE_URL: postgresql://test:test123@localhost:5432/hindu_test
          REDIS_HOST: localhost
      - name: Upload coverage
        uses: codecov/codecov-action@v4
        with:
          token: \${{ secrets.CODECOV_TOKEN }}

  # ============= BUILD =============
  build:
    name: Build Docker Image
    needs: [security-scan, test]
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    permissions:
      contents: read
      packages: write
    steps:
      - uses: actions/checkout@v4
      - uses: docker/setup-buildx-action@v3
      - uses: docker/login-action@v3
        with:
          registry: \${{ env.REGISTRY }}
          username: \${{ github.actor }}
          password: \${{ secrets.GITHUB_TOKEN }}
      - uses: docker/build-push-action@v5
        with:
          context: .
          push: true
          target: production
          tags: \${{ env.REGISTRY }}/\${{ env.IMAGE_NAME }}:latest
          cache-from: type=gha
          cache-to: type=gha,mode=max

  # ============= DEPLOY =============
  deploy:
    name: Deploy to Production
    needs: [build]
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    environment: production
    steps:
      - name: Deploy to Kubernetes
        uses: azure/k8s-set-context@v3
        with:
          kubeconfig: \${{ secrets.KUBE_CONFIG }}
      - name: Update deployment
        run: |
          kubectl set image deployment/hindu-api \
            api=\${{ env.REGISTRY }}/\${{ env.IMAGE_NAME }}:latest
          kubectl rollout status deployment/hindu-api
      - name: Run database migrations
        run: |
          kubectl exec deployment/hindu-api -- npx prisma migrate deploy
      - name: Notify Slack
        uses: 8398a7/action-slack@v3
        with:
          status: \${{ job.status }}
          fields: repo,message,commit,author
        env:
          SLACK_WEBHOOK_URL: \${{ secrets.SLACK_WEBHOOK }}`;

const kubernetesYaml = `# =============================================
# Kubernetes — Production Deployment
# =============================================

apiVersion: apps/v1
kind: Deployment
metadata:
  name: hindu-api
  namespace: production
  labels:
    app: hindu-api
    version: v1
spec:
  replicas: 3
  selector:
    matchLabels:
      app: hindu-api
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  template:
    metadata:
      labels:
        app: hindu-api
    spec:
      serviceAccountName: hindu-api-sa
      securityContext:
        runAsNonRoot: true
        runAsUser: 1001
        fsGroup: 1001
      containers:
        - name: api
          image: ghcr.io/org/hindu-platform:latest
          ports:
            - containerPort: 3000
          env:
            - name: NODE_ENV
              value: "production"
            - name: DATABASE_URL
              valueFrom:
                secretKeyRef:
                  name: hindu-secrets
                  key: database-url
            - name: JWT_ACCESS_SECRET
              valueFrom:
                secretKeyRef:
                  name: hindu-secrets
                  key: jwt-access-secret
          resources:
            requests:
              memory: "256Mi"
              cpu: "250m"
            limits:
              memory: "512Mi"
              cpu: "500m"
          livenessProbe:
            httpGet:
              path: /api/v1/health
              port: 3000
            initialDelaySeconds: 30
            periodSeconds: 15
          readinessProbe:
            httpGet:
              path: /api/v1/health/ready
              port: 3000
            initialDelaySeconds: 10
            periodSeconds: 5
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities:
              drop: ["ALL"]
---
apiVersion: v1
kind: Service
metadata:
  name: hindu-api-service
  namespace: production
spec:
  selector:
    app: hindu-api
  ports:
    - protocol: TCP
      port: 80
      targetPort: 3000
  type: ClusterIP
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: hindu-api-hpa
  namespace: production
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: hindu-api
  minReplicas: 3
  maxReplicas: 20
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
    - type: Resource
      resource:
        name: memory
        target:
          type: Utilization
          averageUtilization: 80`;

const configs = [
  { label: 'docker-compose.yml', key: 'docker', content: dockerCompose, icon: '🐳', color: 'text-blue-400' },
  { label: 'Dockerfile', key: 'dockerfile', content: dockerfile, icon: '📦', color: 'text-cyan-400' },
  { label: 'nginx.conf', key: 'nginx', content: nginxConf, icon: '🔀', color: 'text-green-400' },
  { label: 'ci-cd.yml', key: 'cicd', content: githubActions, icon: '⚙️', color: 'text-orange-400' },
  { label: 'k8s-deploy.yml', key: 'k8s', content: kubernetesYaml, icon: '☸️', color: 'text-purple-400' },
];

const devopsStages = [
  { stage: 'Code Push', icon: '💻', color: 'bg-blue-500', items: ['Git commit', 'Branch protection', 'Code review', 'PR checks'] },
  { stage: 'CI Pipeline', icon: '🔄', color: 'bg-yellow-500', items: ['npm audit', 'Unit tests', 'Snyk scan', 'Coverage check'] },
  { stage: 'Build', icon: '🏗️', color: 'bg-orange-500', items: ['Docker build', 'Multi-stage', 'Layer caching', 'Registry push'] },
  { stage: 'Staging Deploy', icon: '🧪', color: 'bg-purple-500', items: ['Auto-deploy', 'E2E tests', 'Load testing', 'Smoke tests'] },
  { stage: 'Production', icon: '🚀', color: 'bg-green-500', items: ['Rolling update', 'K8s deploy', 'DB migrations', 'Health checks'] },
  { stage: 'Monitor', icon: '📊', color: 'bg-red-500', items: ['Grafana', 'Prometheus', 'Sentry', 'Slack alerts'] },
];

export default function DockerDevOps() {
  const [activeConfig, setActiveConfig] = useState(configs[0]);

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-white mb-1">DevOps & Deployment</h2>
        <p className="text-gray-400 text-sm">Docker, Kubernetes, CI/CD, Nginx — Production-ready infrastructure</p>
      </div>

      {/* CI/CD Pipeline */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
        <h3 className="text-lg font-bold text-white mb-5 flex items-center gap-2">
          <span>🔄</span> CI/CD Pipeline (GitHub Actions)
        </h3>
        <div className="relative">
          {/* Connection Line */}
          <div className="absolute top-8 left-8 right-8 h-0.5 bg-gradient-to-r from-blue-500 via-orange-500 to-green-500 hidden md:block opacity-30"></div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {devopsStages.map((stage, index) => (
              <div key={stage.stage} className="relative bg-gray-800/50 border border-gray-700 rounded-xl p-4 hover:border-orange-500/40 transition-colors">
                <div className={`w-10 h-10 ${stage.color} rounded-xl flex items-center justify-center text-white text-lg mb-3 mx-auto`}>
                  {stage.icon}
                </div>
                <h4 className="text-xs font-bold text-white text-center mb-2">{stage.stage}</h4>
                <ul className="space-y-1">
                  {stage.items.map((item) => (
                    <li key={item} className="text-xs text-gray-500 text-center">{item}</li>
                  ))}
                </ul>
                {index < devopsStages.length - 1 && (
                  <div className="absolute -right-1.5 top-8 text-orange-400 font-bold hidden md:block z-10 text-sm">›</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Infrastructure Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'API Replicas (K8s)', value: '3-20', icon: '☸️', color: 'text-purple-400', sub: 'Auto-scaling HPA' },
          { label: 'Uptime SLA', value: '99.9%', icon: '⚡', color: 'text-green-400', sub: 'Rolling deployments' },
          { label: 'Docker Services', value: '6', icon: '🐳', color: 'text-blue-400', sub: 'Compose stack' },
          { label: 'Deployment Time', value: '<5min', icon: '🚀', color: 'text-orange-400', sub: 'Zero-downtime' },
        ].map((stat) => (
          <div key={stat.label} className="bg-gray-900 border border-gray-800 rounded-xl p-4 text-center hover:border-orange-500/30 transition-colors">
            <div className="text-2xl mb-1">{stat.icon}</div>
            <div className={`text-xl font-bold ${stat.color}`}>{stat.value}</div>
            <div className="text-xs text-gray-400 mt-0.5">{stat.label}</div>
            <div className="text-xs text-gray-600 mt-0.5">{stat.sub}</div>
          </div>
        ))}
      </div>

      {/* Config Files Viewer */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
        {/* Tabs */}
        <div className="flex border-b border-gray-700 overflow-x-auto">
          {configs.map((config) => (
            <button
              key={config.key}
              onClick={() => setActiveConfig(config)}
              className={`flex items-center gap-2 px-4 py-3 text-xs font-medium border-b-2 transition-colors whitespace-nowrap ${
                activeConfig.key === config.key
                  ? 'border-orange-400 text-orange-400 bg-orange-500/5'
                  : 'border-transparent text-gray-400 hover:text-gray-200'
              }`}
            >
              <span>{config.icon}</span>
              <span className={config.color}>{config.label}</span>
            </button>
          ))}
        </div>

        {/* Code Content */}
        <div className="flex">
          {/* Line Numbers */}
          <div className="select-none bg-gray-950 border-r border-gray-800 px-3 py-4 min-w-[3rem]">
            {activeConfig.content.split('\n').map((_, i) => (
              <div key={i} className="text-xs text-gray-700 font-mono leading-relaxed text-right">
                {i + 1}
              </div>
            ))}
          </div>
          {/* Code */}
          <pre className="flex-1 p-4 text-xs font-mono overflow-auto max-h-[500px] bg-gray-950 leading-relaxed text-gray-300">
            {activeConfig.content}
          </pre>
        </div>
      </div>

      {/* Environment Variables */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <span>🔑</span> Environment Variables (.env)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            {
              category: 'Application',
              vars: [
                ['NODE_ENV', 'production'],
                ['PORT', '3000'],
                ['APP_URL', 'https://api.hinduplatform.com'],
                ['FRONTEND_URL', 'https://hinduplatform.com'],
              ],
            },
            {
              category: 'Database',
              vars: [
                ['DATABASE_URL', 'postgresql://user:pass@host:5432/db'],
                ['DB_POOL_MAX', '20'],
                ['DB_SSL', 'true'],
              ],
            },
            {
              category: 'JWT & Auth',
              vars: [
                ['JWT_ACCESS_SECRET', '*** RSA Private Key ***'],
                ['JWT_REFRESH_SECRET', '*** RSA Private Key ***'],
                ['JWT_ACCESS_EXPIRY', '15m'],
                ['JWT_REFRESH_EXPIRY', '7d'],
              ],
            },
            {
              category: 'Redis',
              vars: [
                ['REDIS_HOST', 'redis'],
                ['REDIS_PORT', '6379'],
                ['REDIS_PASSWORD', '*** secret ***'],
                ['REDIS_DB', '0'],
              ],
            },
            {
              category: 'Elasticsearch',
              vars: [
                ['ELASTICSEARCH_URL', 'http://elasticsearch:9200'],
                ['ES_INDEX_TEMPLES', 'temples'],
                ['ES_INDEX_BLOGS', 'blogs'],
              ],
            },
            {
              category: 'AWS / Storage',
              vars: [
                ['AWS_ACCESS_KEY', '*** key ***'],
                ['AWS_SECRET_KEY', '*** secret ***'],
                ['AWS_S3_BUCKET', 'hindu-platform-prod'],
                ['AWS_REGION', 'ap-south-1'],
              ],
            },
            {
              category: 'Email (SMTP)',
              vars: [
                ['SMTP_HOST', 'smtp.sendgrid.net'],
                ['SMTP_PORT', '587'],
                ['SMTP_USER', 'apikey'],
                ['SMTP_PASS', '*** sendgrid key ***'],
              ],
            },
            {
              category: 'Security',
              vars: [
                ['ALLOWED_ORIGINS', 'https://hinduplatform.com'],
                ['RATE_LIMIT_TTL', '60'],
                ['RATE_LIMIT_MAX', '100'],
                ['BCRYPT_ROUNDS', '12'],
              ],
            },
          ].map((section) => (
            <div key={section.category} className="bg-gray-800/50 rounded-xl border border-gray-700 overflow-hidden">
              <div className="px-4 py-2 bg-gray-800 border-b border-gray-700">
                <span className="text-xs font-bold text-orange-400 uppercase">{section.category}</span>
              </div>
              <div className="p-3 space-y-1.5">
                {section.vars.map(([key, val]) => (
                  <div key={key} className="flex items-center gap-2 text-xs font-mono">
                    <span className="text-cyan-300 flex-shrink-0">{key}</span>
                    <span className="text-gray-600">=</span>
                    <span className="text-yellow-200 truncate">{val}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Infrastructure Overview */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <span>🏗️</span> Production Infrastructure
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              tier: 'Edge Layer',
              color: 'border-blue-500/30 bg-blue-500/5',
              icon: '🌐',
              services: [
                { name: 'Cloudflare CDN', desc: 'DDoS protection, WAF, CDN' },
                { name: 'SSL/TLS', desc: 'Auto-renewed certificates' },
                { name: 'DNS Management', desc: 'GeoDNS routing' },
              ],
            },
            {
              tier: 'Application Layer',
              color: 'border-orange-500/30 bg-orange-500/5',
              icon: '⚙️',
              services: [
                { name: 'Nginx', desc: 'Reverse proxy, rate limiting' },
                { name: 'NestJS (K8s)', desc: '3-20 pods auto-scaling' },
                { name: 'Bull Workers', desc: 'Background job processing' },
              ],
            },
            {
              tier: 'Data Layer',
              color: 'border-green-500/30 bg-green-500/5',
              icon: '🗄️',
              services: [
                { name: 'PostgreSQL 16', desc: 'Primary + Read replicas' },
                { name: 'Redis Cluster', desc: 'Cache + Queue + Sessions' },
                { name: 'Elasticsearch', desc: 'Full-text search + Geo' },
                { name: 'AWS S3', desc: 'Media storage + CDN' },
              ],
            },
          ].map((tier) => (
            <div key={tier.tier} className={`border rounded-xl p-4 ${tier.color}`}>
              <h4 className="font-bold text-white mb-3 flex items-center gap-2">
                <span>{tier.icon}</span> {tier.tier}
              </h4>
              <ul className="space-y-2">
                {tier.services.map((svc) => (
                  <li key={svc.name} className="flex flex-col">
                    <span className="text-sm text-gray-200 font-medium">{svc.name}</span>
                    <span className="text-xs text-gray-500">{svc.desc}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
