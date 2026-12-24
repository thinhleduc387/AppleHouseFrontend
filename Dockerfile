# build stage
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ENV NODE_OPTIONS=--max-old-space-size=2048
RUN npm run build

# run stage
FROM nginx:stable-alpine
WORKDIR /run
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
RUN chown -R nginx:nginx /usr/share/nginx/html /var/cache/nginx /etc/nginx/conf.d
RUN touch /run/nginx.pid
RUN chown nginx:nginx /run/nginx.pid
USER nginx
EXPOSE 80
