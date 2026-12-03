# Build docker image for frontend
FROM node:25-alpine AS frontend-build

COPY ./Frontend /app

WORKDIR /app

RUN npm install

RUN npm run build

# Build docker image for backend
FROM node:25-alpine

COPY ./Backend /app

WORKDIR /app

RUN npm install

COPY --from=frontend-build /app/dist /app/public

CMD ["node", "server.js"]
