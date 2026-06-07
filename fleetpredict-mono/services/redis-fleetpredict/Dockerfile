FROM redis:alpine

# Drop root. The upstream image's entrypoint skips the su-exec hand-off when
# the command is an arbitrary `sh -c ...`, so we pin the user explicitly.
USER redis

# Expose default Redis port
EXPOSE 6379