FROM n8nio/n8n:latest

USER root

# Bake the workflow definition into the image so it can be auto-imported
# at container startup without needing a host bind mount.
COPY --chown=node:node workflow.json /workflows/workflow.json
# Workflow references a Redis credential by id; n8n stores credentials
# separately from workflows, so without this the activation fails with
# "Credential with ID ... does not exist for type redis".
COPY --chown=node:node credentials.json /workflows/credentials.json

USER node

# n8n data directory
VOLUME /home/node/.n8n

EXPOSE 5678

ENTRYPOINT ["tini", "--", "/docker-entrypoint.sh"]