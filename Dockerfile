# Etapa 1: compila el front. API_URL y DEMO se inyectan como argumentos de build.
FROM node:22-alpine AS build
WORKDIR /app
ARG API_URL=http://localhost:8080
ARG DEMO=false
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN sed -i "s|__API_URL__|${API_URL}|g; s|DEMO: false|DEMO: ${DEMO}|g" src/environments/environment.ts \
  && npx ng build --configuration production

# Etapa 2: Nginx sirve los estáticos con cabeceras de seguridad.
FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/registro-colegio/browser /usr/share/nginx/html
EXPOSE 80
