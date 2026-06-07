# =============================================================================
# FleetPredict API Gateway Dockerfile
# Multi-stage build for the Fastify API gateway service
# Build context: monorepo root (required for @fleetpredict/shared workspace pkg)
# =============================================================================

# -----------------------------------------------------------------------------
# Stage 1: Builder
# Install all dependencies and compile TypeScript to JavaScript.
# This stage is discarded after build — devDependencies won't be in final image.
# -----------------------------------------------------------------------------
FROM node:22-alpine AS builder

WORKDIR /app

# Copy workspace manifests first (layer caching — reinstall only on pkg changes)
COPY package.json package-lock.json ./
COPY packages/shared/package.json ./packages/shared/package.json
COPY services/javascript-fleetpredict-api/package.json ./services/javascript-fleetpredict-api/package.json

# Install ALL dependencies (including devDependencies for TypeScript)
RUN npm ci

# Copy shared package source (workspace symlink target)
COPY packages/shared ./packages/shared

# Copy API source files
COPY services/javascript-fleetpredict-api/tsconfig.json ./services/javascript-fleetpredict-api/tsconfig.json
COPY services/javascript-fleetpredict-api/src ./services/javascript-fleetpredict-api/src

# Compile TypeScript to JavaScript (outputs to services/javascript-fleetpredict-api/dist)
WORKDIR /app/services/javascript-fleetpredict-api
RUN npx tsc -p tsconfig.json

# -----------------------------------------------------------------------------
# Stage 2: Production
# Minimal image with only production dependencies and compiled code.
# -----------------------------------------------------------------------------
FROM node:22-alpine AS production

WORKDIR /app

# Copy workspace manifests
COPY package.json package-lock.json ./
COPY packages/shared/package.json ./packages/shared/package.json
COPY services/javascript-fleetpredict-api/package.json ./services/javascript-fleetpredict-api/package.json

# Copy shared package (needed for workspace symlink resolution)
COPY ./packages/shared ./packages/shared

# Install ONLY production dependencies (no TypeScript, no dev tools)
RUN npm ci --omit=dev

# Copy compiled JavaScript from builder stage
COPY --from=builder /app/services/javascript-fleetpredict-api/dist ./services/javascript-fleetpredict-api/dist

# -----------------------------------------------------------------------------
# Security: Run as non-root user
# -----------------------------------------------------------------------------
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

USER nodejs

WORKDIR /app/services/javascript-fleetpredict-api

EXPOSE 6007

CMD ["node", "./dist/app.js"]
