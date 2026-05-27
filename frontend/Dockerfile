# ---------- Build stage ----------
FROM node:20-alpine AS build
WORKDIR /app

# Build-time API base URL (React reads this during npm run build)
ARG REACT_APP_API_BASE_URL
ENV REACT_APP_API_BASE_URL=$REACT_APP_API_BASE_URL

# Install dependencies
COPY package*.json ./
RUN npm ci

# Copy rest of the code
COPY . .

# Build the app
RUN npm run build

# ---------- Runtime stage ----------
FROM nginx:1.27-alpine

RUN rm -rf /usr/share/nginx/html/*

COPY --from=build /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
