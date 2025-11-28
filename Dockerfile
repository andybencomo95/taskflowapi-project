FROM node:18-alpine
WORKDIR /app
COPY package.json ./
COPY tsconfig.json ./
RUN npm ci
COPY src ./src
RUN npm run build
ENV NODE_ENV=production
EXPOSE 3000
CMD ["node", "dist/server.js"]
