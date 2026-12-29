FROM nginx:1.31.11-alpine@sha256:25a0ee122bb000ec1286aa01f6dd34c8e01fb1a2c730e723398c513093cdc2c8

ARG VCS_REF=unknown

LABEL org.opencontainers.image.source="https://github.com/AntonSatt/personal-portfolio" \
      org.opencontainers.image.description="Anton Satterkvist's personal portfolio" \
      org.opencontainers.image.revision="${VCS_REF}"

COPY *.html /usr/share/nginx/html/
COPY sv/ /usr/share/nginx/html/sv/
COPY *.css script.js robots.txt sitemap.xml /usr/share/nginx/html/
COPY assets/ /usr/share/nginx/html/assets/

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1
