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

COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]