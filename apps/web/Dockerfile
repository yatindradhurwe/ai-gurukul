FROM node:22-slim AS build
WORKDIR /srv
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Read when the app is built: 1 = real services, empty = the sample-data demo.
ARG NEXT_PUBLIC_LIVE=1
ENV NEXT_PUBLIC_LIVE=$NEXT_PUBLIC_LIVE NEXT_TELEMETRY_DISABLED=1
RUN npm run build && npm prune --omit=dev

FROM node:22-slim
WORKDIR /srv
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
COPY --from=build --chown=node /srv ./
USER node
EXPOSE 3000
# CORE_URL and SCHOOL_URL are read when the container starts.
CMD ["node", "node_modules/next/dist/bin/next", "start", "-p", "3000"]
