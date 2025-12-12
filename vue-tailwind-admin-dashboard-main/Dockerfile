# ---------------------------------
# 🚧 1. BUILD STAGE (Node + Vite)
# ---------------------------------
FROM node:20 AS build-stage

WORKDIR /app

COPY package.json package-lock.json ./

# ❗ Install ALL dependencies, including devDependencies
RUN npm install

# Copy project source
COPY . .

# Build production
RUN npm run build


# ---------------------------------
# 🚀 2. PRODUCTION STAGE (Nginx)
# ---------------------------------
FROM nginx:alpine AS production-stage

COPY --from=build-stage /app/dist /usr/share/nginx/html

COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
