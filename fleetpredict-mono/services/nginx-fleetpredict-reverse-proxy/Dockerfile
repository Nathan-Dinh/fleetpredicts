# =============================================================================
# FleetPredict Reverse Proxy Nginx Dockerfile
# =============================================================================
# Purpose:
#   Standalone reverse proxy for FleetPredict stack.
#   Routes requests to:
#     - Vue frontend container (web)
#     - Fastify API container (api)
# =============================================================================

FROM nginx:alpine

# Set working directory
WORKDIR /etc/nginx

# Select config file at build time (default: prod config)
# Override with: --build-arg CONFIG_FILE=nginx.dev.conf
ARG CONFIG_FILE=nginx.conf
COPY ./services/nginx-fleetpredict-reverse-proxy/${CONFIG_FILE} /etc/nginx/nginx.conf

# Expose HTTP and HTTPS ports
EXPOSE 80 443

# Run Nginx in foreground
CMD ["nginx", "-g", "daemon off;"]
