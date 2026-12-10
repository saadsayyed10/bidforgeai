# Multi-stage Dockerfile for BidForge AI Backend

# ============================================
# Stage 1: Base / Dependencies
# ============================================
FROM node:22-alpine AS base

# Install dependencies needed for Prisma and native modules
RUN apk add --no-cache \
    openssl \
    postgresql-client \
    && npm install -g npm@latest

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install all dependencies (including devDependencies for build)
RUN npm ci

# Copy Prisma schema
COPY prisma ./prisma/

# Generate Prisma Client
RUN npx prisma generate

# ============================================
# Stage 2: Builder
# ============================================
FROM base AS builder

# Copy source code
COPY src ./src/
COPY tsconfig.json ./

# Build TypeScript
RUN npm run build

# ============================================
# Stage 3: Production Dependencies
# ============================================
FROM node:22-alpine AS prod-deps

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install only production dependencies
RUN npm ci --omit=dev

# Copy Prisma schema and generated client
COPY prisma ./prisma/
COPY --from=base /app/node_modules/.prisma ./node_modules/.prisma

# ============================================
# Stage 4: Production Runner
# ============================================
FROM node:22-alpine AS runner

# Install runtime dependencies
RUN apk add --no-cache \
    openssl \
    postgresql-client \
    dumb-init

WORKDIR /app

# Create non-root user for security
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

# Copy production dependencies
COPY --from=prod-deps --chown=nodejs:nodejs /app/node_modules ./node_modules

# Copy built application
COPY --from=builder --chown=nodejs:nodejs /app/dist ./dist

# Copy Prisma schema (needed for migrations at runtime)
COPY --chown=nodejs:nodejs prisma ./prisma/

# Switch to non-root user
USER nodejs

# Expose port
EXPOSE 8000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:8000/api/health || exit 1

# Use dumb-init to handle signals properly
ENTRYPOINT ["dumb-init", "--"]

# Start the application
CMD ["node", "dist/server.js"]