# Build stage
FROM node:18-alpine as build

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy source code
COPY . .

# Accept build args and set as environment variables for Vite
ARG VITE_API_URL
ARG VITE_GOONG_MAP_KEY
ARG VITE_GOONG_API_KEY
ENV VITE_API_URL=${VITE_API_URL}
ENV VITE_GOONG_MAP_KEY=${VITE_GOONG_MAP_KEY}
ENV VITE_GOONG_API_KEY=${VITE_GOONG_API_KEY}

# Build the application
RUN npm run build

# Production stage
FROM nginx:1.23.3

COPY --from=build /app/dist /var/www/applehouse/html
COPY default-nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]