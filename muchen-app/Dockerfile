ARG NODE_IMAGE=node:20.19-alpine
ARG NGINX_IMAGE=nginx:1.27-alpine
ARG PNPM_VERSION=9.15.9

FROM ${NODE_IMAGE} AS build
WORKDIR /app
ARG PNPM_VERSION
RUN npm install -g pnpm@${PNPM_VERSION}
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm build:h5

FROM ${NGINX_IMAGE}
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/build/h5 /usr/share/nginx/html
EXPOSE 80
