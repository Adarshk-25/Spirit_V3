FROM nodered/node-red:4.1.10-22

COPY --chown=node-red:node-red package*.json /data/
RUN cd /data && npm ci --omit=dev --no-audit --no-fund
