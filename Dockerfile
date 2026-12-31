FROM node:24-bookworm AS build
WORKDIR /build
COPY . .
RUN node build.mjs

FROM nginx:stable-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /build/dist/ /srv/zen/
RUN chmod -R a+rX /srv/zen && nginx -t
