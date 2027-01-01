FROM debian:trixie-slim

ENV DEBIAN_FRONTEND=noninteractive
RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates curl gnupg nodejs npm \
    && install -d /etc/apt/keyrings \
    && curl -fsSL https://repo.liquidsoap.info/liquidsoap.asc -o /etc/apt/keyrings/liquidsoap.asc \
    && printf 'Types: deb\nURIs: https://repo.liquidsoap.info/rolling-release-v2.4.x/deb/trixie\nSuites: ./\nSigned-By: /etc/apt/keyrings/liquidsoap.asc\n' > /etc/apt/sources.list.d/liquidsoap.sources \
    && apt-get update \
    && apt-get install -y --no-install-recommends liquidsoap \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY radio/relay/server.liq /app/server.liq
COPY radio/relay/proxy.js /app/proxy.js
ENV PORT=10000
EXPOSE 10000
CMD ["node", "/app/proxy.js"]
