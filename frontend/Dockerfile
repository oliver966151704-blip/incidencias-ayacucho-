FROM node:24-alpine AS build

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

ARG VITE_API_USUARIOS
ARG VITE_API_INCIDENCIAS

ENV VITE_API_USUARIOS=$VITE_API_USUARIOS
ENV VITE_API_INCIDENCIAS=$VITE_API_INCIDENCIAS

RUN npm run build

FROM nginx:alpine

COPY --from=build /app/dist /usr/share/nginx/html

COPY nginx.conf.template /etc/nginx/templates/default.conf.template

ENV PORT=80
ENV DNS_RESOLVER=127.0.0.11
ENV USUARIOS_UPSTREAM=usuarios:8000
ENV INCIDENCIAS_UPSTREAM=incidencias:8001

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]