# syntax=docker/dockerfile:1

# All-in-one image for Hugging Face Spaces (Docker SDK, free):
# frontend + backend + fix4 ML model in one container.
# The ML server and the backend stay on 127.0.0.1; only the frontend
# server is exposed, on port 7860 (the Spaces app port).

# ---- 1) build the frontend --------------------------------------------------------
FROM node:24-bookworm-slim AS frontend-build
WORKDIR /fe
COPY frontend/package.json frontend/package-lock.json* ./
RUN npm install --no-audit --no-fund && npm cache clean --force
COPY frontend/ ./
RUN npm run build

# ---- 2) backend production dependencies -------------------------------------------
FROM node:24-bookworm-slim AS backend-deps
WORKDIR /be
COPY backend/package.json backend/package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts && npm cache clean --force

# ---- 3) runtime: Node + Python (for the fix4 model) --------------------------------
FROM node:24-bookworm-slim AS runtime
ENV NODE_ENV=production
RUN apt-get update \
 && apt-get install -y --no-install-recommends python3 python3-venv ca-certificates \
 && rm -rf /var/lib/apt/lists/*

# Hugging Face Spaces run the container as UID 1000.
RUN useradd -m -u 1000 user
USER user
ENV HOME=/home/user \
    PATH=/home/user/.local/bin:$PATH
WORKDIR $HOME/app

# Python virtualenv with the pinned model requirements (scikit-learn 1.7.2)
COPY --chown=user ml/requirements.txt ./ml/requirements.txt
RUN python3 -m venv $HOME/ml-venv \
 && $HOME/ml-venv/bin/pip install --no-cache-dir -r ml/requirements.txt
COPY --chown=user ml/server.py ml/anemia_lib.py ./ml/
COPY --chown=user ml/models ./ml/models

# Backend
COPY --from=backend-deps --chown=user /be/node_modules ./backend/node_modules
COPY --chown=user backend/package.json ./backend/package.json
COPY --chown=user backend/src ./backend/src

# Frontend (built assets + the tiny static/proxy server, stdlib only)
COPY --from=frontend-build --chown=user /fe/dist ./frontend/dist
COPY --chown=user frontend/server.js ./frontend/server.js

COPY --chown=user start.sh ./start.sh
RUN chmod +x start.sh

# Spaces exposes the app on 7860. The frontend server listens on it and
# proxies /api (and /health, /ready) to the backend on 127.0.0.1:3000,
# so the browser sees one origin and the refresh cookie just works.
ENV PORT=7860 \
    API_URL=http://127.0.0.1:3000 \
    MODEL_PROVIDER=local \
    LOCAL_MODEL_URL=http://127.0.0.1:5000 \
    ML_HOST=127.0.0.1 \
    ML_PORT=5000

EXPOSE 7860
HEALTHCHECK --interval=30s --timeout=5s --start-period=90s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:7860/ready').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["./start.sh"]
