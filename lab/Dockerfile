FROM node:22-alpine

WORKDIR /app
COPY server.mjs ./server.mjs

ENV LAB_HOST=0.0.0.0
ENV LAB_PORT=3001

USER node
EXPOSE 3001

CMD ["node", "server.mjs"]
