# =============================================================================
# FleetPredict Web Frontend Dockerfile
# Multi-stage build for Vue.js SPA served by Nginx
# Build context: monorepo root (required for @fleetpredict/shared workspace pkg)
# =============================================================================

# -----------------------------
# Stage 1: Build Vue.js App
# -----------------------------
FROM node:22-alpine AS build

WORKDIR /app

# Copy workspace manifests first (layer caching — reinstall only on pkg changes)
COPY package.json package-lock.json ./
COPY packages/shared/package.json ./packages/shared/package.json
COPY apps/vue-fleetpredict-web/package.json ./apps/vue-fleetpredict-web/package.json

# Install all workspace dependencies
RUN npm ci

# Copy shared package source (workspace symlink target)
COPY packages/shared ./packages/shared

# Copy web app source (includes .env.production)
COPY apps/vue-fleetpredict-web ./apps/vue-fleetpredict-web

# Build the Vue.js app for production
WORKDIR /app/apps/vue-fleetpredict-web
RUN npm run build

# -----------------------------
# Stage 2: Nginx Web Server
# -----------------------------
FROM nginx:alpine

# Remove default Nginx static assets
RUN rm -rf /usr/share/nginx/html/*

# Copy built static files from the build stage
COPY --from=build /app/apps/vue-fleetpredict-web/dist /usr/share/nginx/html/

# Copy custom Nginx configuration
COPY ./apps/vue-fleetpredict-web/nginx.conf /etc/nginx/conf.d/default.conf

# Expose HTTP port
EXPOSE 80

# Run Nginx in the foreground (required for Docker)
CMD ["nginx", "-g", "daemon off;"]
