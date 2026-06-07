#!/bin/zsh
set -e

# Ensure buildx builder exists and is in use
BUILDER_NAME="fleetpredict-builder"
TAG="latest"
PLATFORMS="linux/amd64,linux/arm64"

if ! docker buildx inspect "$BUILDER_NAME" >/dev/null 2>&1; then
  docker buildx create --name "$BUILDER_NAME" --use
else
  docker buildx use "$BUILDER_NAME"
fi

docker buildx inspect --bootstrap >/dev/null

# Each entry maps "image" -> "dockerfile:context". The n8n and ml Dockerfiles
# use relative COPY paths (workflow.json, requirements-serve.txt, etc.), so they
# need their service dir as context. The rest pull workspace files from the
# monorepo root and need "." as context.
declare -A IMAGES
IMAGES=(
  ["your-dockerhub-username/fleetpredict-web-nginx"]="apps/vue-fleetpredict-web/Dockerfile:."
  ["your-dockerhub-username/fleetpredict-api"]="services/javascript-fleetpredict-api/Dockerfile:."
  ["your-dockerhub-username/fleetpredict-reverse-proxy-nginx"]="services/nginx-fleetpredict-reverse-proxy/Dockerfile:."
  ["your-dockerhub-username/fleetpredict-redis"]="services/redis-fleetpredict/Dockerfile:."
  ["your-dockerhub-username/fleetpredict-n8n"]="services/n8n-fleetpredict-automation/Dockerfile:services/n8n-fleetpredict-automation"
  ["your-dockerhub-username/fleetpredict-ml"]="services/fleetpredict-ml/Dockerfile:services/fleetpredict-ml"
)

for IMAGE in "${(@k)IMAGES}"; do
  ENTRY=${IMAGES[$IMAGE]}
  DOCKERFILE=${ENTRY%%:*}
  CONTEXT=${ENTRY##*:}
  echo "🚀 Building & pushing $IMAGE:$TAG ($PLATFORMS)"

  docker buildx build \
    --platform "$PLATFORMS" \
    -t "$IMAGE:$TAG" \
    -f "$DOCKERFILE" \
    --push \
    "$CONTEXT"
done
