# Etapa 1: arma dist/ (copia los .dc.html a index.html y admin.html)
FROM node:22-alpine AS build
WORKDIR /app
COPY . .
RUN node build.mjs

# Etapa 2: nginx sirve los archivos estáticos
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
