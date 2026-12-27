# One image for all nine websites, or for one of them: --build-arg APPS=teacher-portal
# APP says which one a container runs, PORT on which port.
FROM node:22-slim AS build
WORKDIR /srv
ENV NEXT_TELEMETRY_DISABLED=1 STANDALONE=1 COREPACK_ENABLE_DOWNLOAD_PROMPT=0
RUN npm install -g pnpm@10.28.0
COPY pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm fetch
COPY . .
RUN pnpm install --frozen-lockfile --offline
# Read when the websites are built. NEXT_PUBLIC_LIVE: 1 = real services, empty = the sample-data demo.
ARG APPS=*
ARG NEXT_PUBLIC_LIVE=1
ARG NEXT_PUBLIC_PHONE_PASSWORD=
ARG NEXT_PUBLIC_HOST_URL=http://localhost:3000
RUN NEXT_PUBLIC_LIVE=$NEXT_PUBLIC_LIVE NEXT_PUBLIC_PHONE_PASSWORD=$NEXT_PUBLIC_PHONE_PASSWORD NEXT_PUBLIC_HOST_URL=$NEXT_PUBLIC_HOST_URL \
    pnpm --workspace-concurrency=2 --filter "./apps/$APPS" run build
RUN mkdir /out && for a in apps/*; do \
      if [ -d "$a/.next/standalone" ]; then \
        cp -a "$a/.next/standalone/." /out/ && cp -r "$a/.next/static" "/out/$a/.next/static"; \
        if [ -d "$a/public" ]; then cp -r "$a/public" "/out/$a/"; fi; \
      fi; done

FROM node:22-slim
WORKDIR /srv
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 APP=shell PORT=3000
COPY --from=build --chown=node /out ./
USER node
EXPOSE 3000-3008
CMD ["sh", "-c", "exec node apps/$APP/server.js"]
