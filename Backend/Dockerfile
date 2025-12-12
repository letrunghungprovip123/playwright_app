FROM node:20-slim

RUN apt-get update && apt-get install -y \
    wget \
    libnss3 \
    libatk1.0-0 \
    libatk-bridge2.0-0 \
    libcups2 \
    libdrm2 \
    libxkbcommon0 \
    libxcomposite1 \
    libxdamage1 \
    libxrandr2 \
    libgbm1 \
    libpango-1.0-0 \
    libcairo2 \
    libasound2 \
    libatspi2.0-0 \
    libxshmfence1 \
    fonts-liberation \
    libxfixes3 \
    libxrender1 \
    libxi6 \
    x11-utils \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package.json yarn.lock ./

RUN yarn install --frozen-lockfile

COPY prisma ./prisma
RUN npx prisma generate

RUN npx playwright install chromium

# ❗❗❗ CHỈ COPY BACKEND FILES
COPY tsconfig*.json nest-cli.json ./
COPY src ./src

RUN yarn build

CMD ["node", "dist/main.js"]
