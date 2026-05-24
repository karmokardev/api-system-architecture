import { useState } from 'react';

const tables = [
  {
    name: 'users',
    icon: '👤',
    color: 'border-blue-500/40',
    desc: 'Core user accounts',
    columns: [
      { name: 'id', type: 'UUID', pk: true, nullable: false, desc: 'Primary key' },
      { name: 'email', type: 'VARCHAR(255)', pk: false, nullable: false, desc: 'Unique email address' },
      { name: 'phone', type: 'VARCHAR(20)', pk: false, nullable: true, desc: 'Phone number' },
      { name: 'name', type: 'VARCHAR(100)', pk: false, nullable: false, desc: 'Display name' },
      { name: 'password_hash', type: 'VARCHAR(255)', pk: false, nullable: false, desc: 'Argon2id hash' },
      { name: 'role', type: 'ENUM', pk: false, nullable: false, desc: 'USER | ADMIN | SUPER_ADMIN' },
      { name: 'avatar_url', type: 'TEXT', pk: false, nullable: true, desc: 'S3 avatar URL' },
      { name: 'bio', type: 'TEXT', pk: false, nullable: true, desc: 'User biography' },
      { name: 'points', type: 'INTEGER', pk: false, nullable: false, desc: 'Gamification points' },
      { name: 'is_verified', type: 'BOOLEAN', pk: false, nullable: false, desc: 'Email verified' },
      { name: 'is_active', type: 'BOOLEAN', pk: false, nullable: false, desc: 'Account active' },
      { name: 'is_banned', type: 'BOOLEAN', pk: false, nullable: false, desc: 'Banned status' },
      { name: 'ban_reason', type: 'TEXT', pk: false, nullable: true, desc: 'Reason for ban' },
      { name: 'ban_until', type: 'TIMESTAMP', pk: false, nullable: true, desc: 'Ban expiry time' },
      { name: 'last_login_at', type: 'TIMESTAMP', pk: false, nullable: true, desc: 'Last login time' },
      { name: 'created_at', type: 'TIMESTAMP', pk: false, nullable: false, desc: 'Account creation time' },
      { name: 'updated_at', type: 'TIMESTAMP', pk: false, nullable: false, desc: 'Last update time' },
    ],
  },
  {
    name: 'sessions',
    icon: '🔐',
    color: 'border-red-500/40',
    desc: 'User authentication sessions',
    columns: [
      { name: 'id', type: 'UUID', pk: true, nullable: false, desc: 'Session ID' },
      { name: 'user_id', type: 'UUID FK', pk: false, nullable: false, desc: 'References users' },
      { name: 'refresh_token', type: 'TEXT', pk: false, nullable: false, desc: 'Hashed refresh token' },
      { name: 'device_id', type: 'VARCHAR(255)', pk: false, nullable: true, desc: 'Device fingerprint' },
      { name: 'device_name', type: 'VARCHAR(255)', pk: false, nullable: true, desc: 'Browser/device name' },
      { name: 'device_type', type: 'VARCHAR(50)', pk: false, nullable: true, desc: 'Mobile/Desktop/Tablet' },
      { name: 'ip_address', type: 'INET', pk: false, nullable: true, desc: 'Client IP address' },
      { name: 'user_agent', type: 'TEXT', pk: false, nullable: true, desc: 'HTTP user agent' },
      { name: 'location', type: 'VARCHAR(255)', pk: false, nullable: true, desc: 'Geo location' },
      { name: 'is_active', type: 'BOOLEAN', pk: false, nullable: false, desc: 'Session active' },
      { name: 'expires_at', type: 'TIMESTAMP', pk: false, nullable: false, desc: 'Token expiry' },
      { name: 'last_active_at', type: 'TIMESTAMP', pk: false, nullable: true, desc: 'Last activity' },
      { name: 'created_at', type: 'TIMESTAMP', pk: false, nullable: false, desc: 'Session start' },
    ],
  },
  {
    name: 'temples',
    icon: '🛕',
    color: 'border-orange-500/40',
    desc: 'Temple listings with location data',
    columns: [
      { name: 'id', type: 'UUID', pk: true, nullable: false, desc: 'Primary key' },
      { name: 'name', type: 'VARCHAR(255)', pk: false, nullable: false, desc: 'Temple name' },
      { name: 'slug', type: 'VARCHAR(300)', pk: false, nullable: false, desc: 'URL-friendly name' },
      { name: 'description', type: 'TEXT', pk: false, nullable: true, desc: 'Temple description' },
      { name: 'deity', type: 'VARCHAR(100)', pk: false, nullable: true, desc: 'Primary deity' },
      { name: 'address', type: 'TEXT', pk: false, nullable: false, desc: 'Full address' },
      { name: 'city_id', type: 'UUID FK', pk: false, nullable: false, desc: 'References cities' },
      { name: 'state_id', type: 'UUID FK', pk: false, nullable: false, desc: 'References states' },
      { name: 'country_id', type: 'UUID FK', pk: false, nullable: false, desc: 'References countries' },
      { name: 'latitude', type: 'DECIMAL(10,8)', pk: false, nullable: true, desc: 'GPS latitude' },
      { name: 'longitude', type: 'DECIMAL(11,8)', pk: false, nullable: true, desc: 'GPS longitude' },
      { name: 'category_id', type: 'UUID FK', pk: false, nullable: true, desc: 'Temple category' },
      { name: 'timings', type: 'VARCHAR(255)', pk: false, nullable: true, desc: 'Opening timings' },
      { name: 'status', type: 'ENUM', pk: false, nullable: false, desc: 'PENDING|APPROVED|REJECTED' },
      { name: 'avg_rating', type: 'DECIMAL(3,2)', pk: false, nullable: true, desc: 'Average rating' },
      { name: 'total_reviews', type: 'INTEGER', pk: false, nullable: false, desc: 'Review count' },
      { name: 'submitted_by', type: 'UUID FK', pk: false, nullable: false, desc: 'References users' },
      { name: 'approved_by', type: 'UUID FK', pk: false, nullable: true, desc: 'Admin who approved' },
      { name: 'created_at', type: 'TIMESTAMP', pk: false, nullable: false, desc: 'Creation time' },
    ],
  },
  {
    name: 'blogs',
    icon: '📝',
    color: 'border-purple-500/40',
    desc: 'Blog posts and articles',
    columns: [
      { name: 'id', type: 'UUID', pk: true, nullable: false, desc: 'Primary key' },
      { name: 'title', type: 'VARCHAR(500)', pk: false, nullable: false, desc: 'Blog title' },
      { name: 'slug', type: 'VARCHAR(600)', pk: false, nullable: false, desc: 'URL slug' },
      { name: 'content', type: 'TEXT', pk: false, nullable: false, desc: 'Blog content (markdown)' },
      { name: 'excerpt', type: 'VARCHAR(500)', pk: false, nullable: true, desc: 'Short description' },
      { name: 'cover_image', type: 'TEXT', pk: false, nullable: true, desc: 'Cover image S3 URL' },
      { name: 'author_id', type: 'UUID FK', pk: false, nullable: false, desc: 'References users' },
      { name: 'category_id', type: 'UUID FK', pk: false, nullable: true, desc: 'Blog category' },
      { name: 'status', type: 'ENUM', pk: false, nullable: false, desc: 'DRAFT|PUBLISHED|ARCHIVED' },
      { name: 'total_likes', type: 'INTEGER', pk: false, nullable: false, desc: 'Like count' },
      { name: 'total_comments', type: 'INTEGER', pk: false, nullable: false, desc: 'Comment count' },
      { name: 'total_shares', type: 'INTEGER', pk: false, nullable: false, desc: 'Share count' },
      { name: 'total_views', type: 'INTEGER', pk: false, nullable: false, desc: 'View count' },
      { name: 'reading_time', type: 'INTEGER', pk: false, nullable: true, desc: 'Minutes to read' },
      { name: 'meta_title', type: 'VARCHAR(70)', pk: false, nullable: true, desc: 'SEO title' },
      { name: 'meta_description', type: 'VARCHAR(160)', pk: false, nullable: true, desc: 'SEO description' },
      { name: 'published_at', type: 'TIMESTAMP', pk: false, nullable: true, desc: 'Publish timestamp' },
      { name: 'created_at', type: 'TIMESTAMP', pk: false, nullable: false, desc: 'Creation time' },
    ],
  },
  {
    name: 'blog_comments',
    icon: '💬',
    color: 'border-indigo-500/40',
    desc: 'Nested blog comments system',
    columns: [
      { name: 'id', type: 'UUID', pk: true, nullable: false, desc: 'Primary key' },
      { name: 'blog_id', type: 'UUID FK', pk: false, nullable: false, desc: 'References blogs' },
      { name: 'user_id', type: 'UUID FK', pk: false, nullable: false, desc: 'Comment author' },
      { name: 'parent_id', type: 'UUID FK', pk: false, nullable: true, desc: 'Parent comment (nested)' },
      { name: 'content', type: 'TEXT', pk: false, nullable: false, desc: 'Comment text' },
      { name: 'total_likes', type: 'INTEGER', pk: false, nullable: false, desc: 'Comment likes' },
      { name: 'is_edited', type: 'BOOLEAN', pk: false, nullable: false, desc: 'Was it edited' },
      { name: 'is_deleted', type: 'BOOLEAN', pk: false, nullable: false, desc: 'Soft delete flag' },
      { name: 'created_at', type: 'TIMESTAMP', pk: false, nullable: false, desc: 'Posted at' },
    ],
  },
  {
    name: 'festivals',
    icon: '🎉',
    color: 'border-yellow-500/40',
    desc: 'Hindu festivals and events',
    columns: [
      { name: 'id', type: 'UUID', pk: true, nullable: false, desc: 'Primary key' },
      { name: 'name', type: 'VARCHAR(255)', pk: false, nullable: false, desc: 'Festival name' },
      { name: 'name_hindi', type: 'VARCHAR(255)', pk: false, nullable: true, desc: 'Hindi name' },
      { name: 'description', type: 'TEXT', pk: false, nullable: true, desc: 'Festival details' },
      { name: 'festival_date', type: 'DATE', pk: false, nullable: false, desc: 'Calendar date' },
      { name: 'category', type: 'VARCHAR(100)', pk: false, nullable: true, desc: 'Festival type' },
      { name: 'tithi', type: 'VARCHAR(100)', pk: false, nullable: true, desc: 'Hindu tithi' },
      { name: 'paksha', type: 'VARCHAR(50)', pk: false, nullable: true, desc: 'Shukla/Krishna paksha' },
      { name: 'month', type: 'VARCHAR(50)', pk: false, nullable: true, desc: 'Hindu month' },
      { name: 'significance', type: 'TEXT', pk: false, nullable: true, desc: 'Religious significance' },
      { name: 'image_url', type: 'TEXT', pk: false, nullable: true, desc: 'Festival image' },
      { name: 'is_national', type: 'BOOLEAN', pk: false, nullable: false, desc: 'National/Regional' },
      { name: 'created_at', type: 'TIMESTAMP', pk: false, nullable: false, desc: 'Created time' },
    ],
  },
  {
    name: 'notifications',
    icon: '🔔',
    color: 'border-cyan-500/40',
    desc: 'In-app notification records',
    columns: [
      { name: 'id', type: 'UUID', pk: true, nullable: false, desc: 'Primary key' },
      { name: 'user_id', type: 'UUID FK', pk: false, nullable: false, desc: 'Target user' },
      { name: 'type', type: 'VARCHAR(100)', pk: false, nullable: false, desc: 'Notification type' },
      { name: 'title', type: 'VARCHAR(255)', pk: false, nullable: false, desc: 'Notification title' },
      { name: 'body', type: 'TEXT', pk: false, nullable: false, desc: 'Notification body' },
      { name: 'data', type: 'JSONB', pk: false, nullable: true, desc: 'Additional metadata' },
      { name: 'is_read', type: 'BOOLEAN', pk: false, nullable: false, desc: 'Read status' },
      { name: 'read_at', type: 'TIMESTAMP', pk: false, nullable: true, desc: 'When read' },
      { name: 'created_at', type: 'TIMESTAMP', pk: false, nullable: false, desc: 'Created at' },
    ],
  },
  {
    name: 'activity_logs',
    icon: '📊',
    color: 'border-green-500/40',
    desc: 'System and user activity audit trail',
    columns: [
      { name: 'id', type: 'UUID', pk: true, nullable: false, desc: 'Primary key' },
      { name: 'user_id', type: 'UUID FK', pk: false, nullable: true, desc: 'Actor user' },
      { name: 'action', type: 'VARCHAR(100)', pk: false, nullable: false, desc: 'Action performed' },
      { name: 'entity_type', type: 'VARCHAR(50)', pk: false, nullable: true, desc: 'Type of entity' },
      { name: 'entity_id', type: 'UUID', pk: false, nullable: true, desc: 'Entity ID affected' },
      { name: 'metadata', type: 'JSONB', pk: false, nullable: true, desc: 'Extra context data' },
      { name: 'ip_address', type: 'INET', pk: false, nullable: true, desc: 'Request IP' },
      { name: 'user_agent', type: 'TEXT', pk: false, nullable: true, desc: 'Browser info' },
      { name: 'severity', type: 'VARCHAR(20)', pk: false, nullable: false, desc: 'INFO|WARN|ERROR|CRITICAL' },
      { name: 'created_at', type: 'TIMESTAMP', pk: false, nullable: false, desc: 'Event time' },
    ],
  },
  {
    name: 'leaderboards',
    icon: '🏆',
    color: 'border-yellow-500/40',
    desc: 'User rankings and points',
    columns: [
      { name: 'id', type: 'UUID', pk: true, nullable: false, desc: 'Primary key' },
      { name: 'user_id', type: 'UUID FK', pk: false, nullable: false, desc: 'References users' },
      { name: 'total_points', type: 'INTEGER', pk: false, nullable: false, desc: 'All-time points' },
      { name: 'weekly_points', type: 'INTEGER', pk: false, nullable: false, desc: 'This week points' },
      { name: 'monthly_points', type: 'INTEGER', pk: false, nullable: false, desc: 'This month points' },
      { name: 'rank', type: 'INTEGER', pk: false, nullable: true, desc: 'Current global rank' },
      { name: 'badge', type: 'VARCHAR(50)', pk: false, nullable: true, desc: 'Current badge level' },
      { name: 'updated_at', type: 'TIMESTAMP', pk: false, nullable: false, desc: 'Last updated' },
    ],
  },
];

const prismaSchema = `// ============================================
// PRISMA SCHEMA — Global Hindu Community Platform
// ============================================

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ---- ENUMS ----

enum UserRole {
  USER
  ADMIN
  SUPER_ADMIN
}

enum TempleStatus {
  PENDING
  APPROVED
  REJECTED
  SUSPENDED
}

enum BlogStatus {
  DRAFT
  PUBLISHED
  ARCHIVED
}

// ---- MODELS ----

model User {
  id           String    @id @default(uuid())
  email        String    @unique
  phone        String?   @unique
  name         String
  passwordHash String    @map("password_hash")
  role         UserRole  @default(USER)
  avatarUrl    String?   @map("avatar_url")
  bio          String?
  points       Int       @default(0)
  isVerified   Boolean   @default(false) @map("is_verified")
  isActive     Boolean   @default(true) @map("is_active")
  isBanned     Boolean   @default(false) @map("is_banned")
  banReason    String?   @map("ban_reason")
  banUntil     DateTime? @map("ban_until")
  lastLoginAt  DateTime? @map("last_login_at")
  createdAt    DateTime  @default(now()) @map("created_at")
  updatedAt    DateTime  @updatedAt @map("updated_at")

  sessions      Session[]
  blogs         Blog[]
  templeReviews TempleReview[]
  notifications Notification[]
  leaderboard   Leaderboard?
  activityLogs  ActivityLog[]
  temples       Temple[]       @relation("TempleSubmitter")
  followers     Follow[]       @relation("Following")
  following     Follow[]       @relation("Follower")

  @@map("users")
  @@index([email])
  @@index([role])
}

model Session {
  id           String    @id @default(uuid())
  userId       String    @map("user_id")
  refreshToken String    @map("refresh_token")
  deviceId     String?   @map("device_id")
  deviceName   String?   @map("device_name")
  deviceType   String?   @map("device_type")
  ipAddress    String?   @map("ip_address")
  userAgent    String?   @map("user_agent")
  location     String?
  isActive     Boolean   @default(true) @map("is_active")
  expiresAt    DateTime  @map("expires_at")
  lastActiveAt DateTime? @map("last_active_at")
  createdAt    DateTime  @default(now()) @map("created_at")

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@map("sessions")
  @@index([userId])
  @@index([refreshToken])
}

model Temple {
  id          String       @id @default(uuid())
  name        String
  slug        String       @unique
  description String?
  deity       String?
  address     String
  latitude    Decimal?     @db.Decimal(10, 8)
  longitude   Decimal?     @db.Decimal(11, 8)
  timings     String?
  status      TempleStatus @default(PENDING)
  avgRating   Decimal?     @map("avg_rating") @db.Decimal(3, 2)
  totalReviews Int         @default(0) @map("total_reviews")
  submittedBy String       @map("submitted_by")
  approvedBy  String?      @map("approved_by")
  createdAt   DateTime     @default(now()) @map("created_at")
  updatedAt   DateTime     @updatedAt @map("updated_at")

  submitter User           @relation("TempleSubmitter", fields: [submittedBy], references: [id])
  images    TempleImage[]
  reviews   TempleReview[]

  @@map("temples")
  @@index([status])
  @@index([latitude, longitude])
}

model Blog {
  id          String     @id @default(uuid())
  title       String
  slug        String     @unique
  content     String
  excerpt     String?
  coverImage  String?    @map("cover_image")
  authorId    String     @map("author_id")
  status      BlogStatus @default(DRAFT)
  totalLikes  Int        @default(0) @map("total_likes")
  totalViews  Int        @default(0) @map("total_views")
  publishedAt DateTime?  @map("published_at")
  metaTitle       String? @map("meta_title")
  metaDescription String? @map("meta_description")
  createdAt   DateTime   @default(now()) @map("created_at")
  updatedAt   DateTime   @updatedAt @map("updated_at")

  author   User          @relation(fields: [authorId], references: [id])
  comments BlogComment[]

  @@map("blogs")
  @@index([status])
  @@index([authorId])
}`;

export default function DatabaseSchema() {
  const [selectedTable, setSelectedTable] = useState<string>('users');
  const [view, setView] = useState<'visual' | 'prisma' | 'er'>('visual');

  const table = tables.find((t) => t.name === selectedTable);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white mb-1">Database Schema</h2>
          <p className="text-gray-400 text-sm">PostgreSQL 16 + Prisma ORM — 25+ tables with relationships</p>
        </div>
        <div className="flex gap-2">
          {(['visual', 'prisma', 'er'] as const).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors capitalize ${
                view === v
                  ? 'bg-orange-500/20 text-orange-400 border-orange-500/40'
                  : 'text-gray-400 border-gray-700 hover:border-gray-500'
              }`}
            >
              {v === 'visual' ? '📊 Visual' : v === 'prisma' ? '📄 Prisma Schema' : '🔗 ER Diagram'}
            </button>
          ))}
        </div>
      </div>

      {view === 'visual' && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          {/* Table List */}
          <div className="space-y-1">
            <p className="text-xs text-gray-500 uppercase font-medium mb-2">Tables ({tables.length})</p>
            {tables.map((t) => (
              <button
                key={t.name}
                onClick={() => setSelectedTable(t.name)}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm border transition-all text-left ${
                  selectedTable === t.name
                    ? 'bg-orange-500/20 text-orange-400 border-orange-500/40'
                    : 'text-gray-400 border-gray-800 hover:border-gray-600 hover:text-gray-200'
                }`}
              >
                <span>{t.icon}</span>
                <span className="font-mono">{t.name}</span>
                <span className="ml-auto text-xs text-gray-600">{t.columns.length}</span>
              </button>
            ))}
          </div>

          {/* Table Detail */}
          {table && (
            <div className="lg:col-span-3">
              <div className={`border rounded-2xl overflow-hidden ${table.color} bg-gray-900/50`}>
                <div className="p-4 border-b border-gray-700 flex items-center gap-3 bg-gray-900">
                  <span className="text-2xl">{table.icon}</span>
                  <div>
                    <h3 className="font-bold text-white font-mono">{table.name}</h3>
                    <p className="text-xs text-gray-400">{table.desc} — {table.columns.length} columns</p>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-700 bg-gray-800/50">
                        <th className="text-left py-2 px-4 text-gray-400 font-medium text-xs">Column</th>
                        <th className="text-left py-2 px-4 text-gray-400 font-medium text-xs">Type</th>
                        <th className="text-center py-2 px-4 text-gray-400 font-medium text-xs">PK</th>
                        <th className="text-center py-2 px-4 text-gray-400 font-medium text-xs">NULL</th>
                        <th className="text-left py-2 px-4 text-gray-400 font-medium text-xs">Description</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-800">
                      {table.columns.map((col) => (
                        <tr key={col.name} className="hover:bg-gray-800/30">
                          <td className="py-2 px-4">
                            <div className="flex items-center gap-2">
                              {col.pk && <span className="text-yellow-400 text-xs">🔑</span>}
                              <code className={`text-xs font-mono ${col.pk ? 'text-yellow-300' : col.type.includes('FK') ? 'text-blue-300' : 'text-gray-300'}`}>
                                {col.name}
                              </code>
                            </div>
                          </td>
                          <td className="py-2 px-4">
                            <code className="text-xs font-mono text-orange-300">{col.type}</code>
                          </td>
                          <td className="py-2 px-4 text-center">
                            {col.pk ? <span className="text-yellow-400 text-xs">✓</span> : <span className="text-gray-700 text-xs">-</span>}
                          </td>
                          <td className="py-2 px-4 text-center">
                            <span className={`text-xs ${col.nullable ? 'text-green-400' : 'text-red-400'}`}>
                              {col.nullable ? 'YES' : 'NO'}
                            </span>
                          </td>
                          <td className="py-2 px-4 text-xs text-gray-500">{col.desc}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {view === 'prisma' && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
          <div className="p-3 border-b border-gray-700 flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-red-500"></span>
            <span className="w-3 h-3 rounded-full bg-yellow-500"></span>
            <span className="w-3 h-3 rounded-full bg-green-500"></span>
            <span className="ml-3 text-xs text-gray-400 font-mono">prisma/schema.prisma</span>
          </div>
          <pre className="p-6 text-xs font-mono text-gray-300 overflow-auto max-h-[70vh] leading-relaxed">
            <code>{prismaSchema}</code>
          </pre>
        </div>
      )}

      {view === 'er' && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <h3 className="text-lg font-bold text-white mb-6 text-center">Entity Relationship Diagram</h3>
          <div className="grid grid-cols-3 md:grid-cols-5 gap-3">
            {[
              { name: 'users', relations: ['sessions', 'blogs', 'temples', 'leaderboards', 'notifications'], color: 'bg-blue-500' },
              { name: 'sessions', relations: ['users'], color: 'bg-red-500' },
              { name: 'temples', relations: ['users', 'temple_images', 'temple_reviews', 'countries', 'cities'], color: 'bg-orange-500' },
              { name: 'blogs', relations: ['users', 'blog_comments', 'categories'], color: 'bg-purple-500' },
              { name: 'blog_comments', relations: ['blogs', 'users'], color: 'bg-indigo-500' },
              { name: 'festivals', relations: ['tithis'], color: 'bg-yellow-600' },
              { name: 'notifications', relations: ['users'], color: 'bg-cyan-500' },
              { name: 'countries', relations: ['states', 'temples'], color: 'bg-teal-500' },
              { name: 'states', relations: ['countries', 'cities'], color: 'bg-emerald-500' },
              { name: 'cities', relations: ['states', 'temples'], color: 'bg-green-500' },
              { name: 'categories', relations: ['temples', 'blogs'], color: 'bg-pink-500' },
              { name: 'leaderboards', relations: ['users'], color: 'bg-yellow-500' },
              { name: 'activity_logs', relations: ['users'], color: 'bg-gray-500' },
              { name: 'reports', relations: ['users'], color: 'bg-red-600' },
              { name: 'temple_reviews', relations: ['temples', 'users'], color: 'bg-orange-600' },
            ].map((entity) => (
              <div key={entity.name} className="bg-gray-800 border border-gray-700 rounded-xl p-3 hover:border-orange-500/40 transition-colors">
                <div className={`w-3 h-3 rounded-full ${entity.color} mb-2`}></div>
                <div className="text-xs font-mono font-bold text-white mb-2">{entity.name}</div>
                <div className="space-y-0.5">
                  {entity.relations.map((rel) => (
                    <div key={rel} className="flex items-center gap-1 text-xs text-gray-500">
                      <span>↔</span>
                      <span className="font-mono">{rel}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Legend */}
          <div className="mt-6 flex flex-wrap gap-4 justify-center text-xs text-gray-500">
            <div className="flex items-center gap-2"><div className="w-4 h-0.5 bg-blue-400"></div> One-to-One</div>
            <div className="flex items-center gap-2"><div className="w-4 h-0.5 bg-green-400"></div> One-to-Many</div>
            <div className="flex items-center gap-2"><div className="w-4 h-0.5 bg-orange-400"></div> Many-to-Many</div>
            <div className="flex items-center gap-2"><div className="w-4 h-0.5 bg-red-400"></div> Foreign Key</div>
          </div>
        </div>
      )}

      {/* Database Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Tables', value: '25+', icon: '🗄️', color: 'text-blue-400' },
          { label: 'Indexes', value: '40+', icon: '⚡', color: 'text-yellow-400' },
          { label: 'Relationships', value: '30+', icon: '🔗', color: 'text-orange-400' },
          { label: 'JSONB Columns', value: '8', icon: '📦', color: 'text-green-400' },
        ].map((s) => (
          <div key={s.label} className="bg-gray-900 border border-gray-800 rounded-xl p-4 text-center">
            <div className="text-xl mb-1">{s.icon}</div>
            <div className={`text-xl font-bold ${s.color}`}>{s.value}</div>
            <div className="text-xs text-gray-500 mt-1">{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
