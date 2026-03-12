# Bambeso — AliExpress Scraper Wrapper

This is a fork of [sudheer-ranga/aliexpress-product-scraper](https://github.com/sudheer-ranga/aliexpress-product-scraper) with a single addition: `server.js`, a minimal HTTP wrapper that lets the Bambeso Python pipeline call the scraper over localhost.

**Only `server.js` and `BAMBESO.md` are ours. Everything else is the upstream library — don't modify it.**

---

## Setup (Raspberry Pi — tested on Pi 5, aarch64)

**Requirements:** Node v24+, pnpm

### 1. Install Node v24 via nvm
```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
source ~/.bashrc
nvm install 24
nvm use 24
```

> ⚠️ If nvm prompts you to run `nvm use --delete-prefix`, **don't**. It will wipe your `.npmrc`.
> If you already ran it, restore it with:
> `echo "prefix=/home/connector/.npm-global" > ~/.npmrc`

### 2. Install pnpm
```bash
npm install -g pnpm
```

### 3. Install the library's dependencies
```bash
cd aliexpress-scraper
pnpm install
```

### 4. Install express via pnpm
Use pnpm here — not npm. Mixing npm and pnpm in the same project causes conflicts.
```bash
pnpm add express
```

### 5. Puppeteer + Chromium on ARM
Puppeteer's bundled Chrome binary does not run on ARM (aarch64). The Pi has system Chromium
already installed — use that instead by passing an environment variable at startup.

No extra install needed. Just use the start command below.

### 6. Start the service
```bash
PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium node server.js
```

The service starts on port `3001` by default. Override with `PORT=xxxx PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium node server.js`.

---

## Usage

**Health check:**
```bash
curl http://localhost:3001/health
# {"status":"ok","service":"aliexpress-scraper"}
```

**Product lookup — pass the numeric ID from the AliExpress URL:**
```bash
# URL: https://www.aliexpress.com/item/1005007429636284.html
curl "http://localhost:3001/product?id=1005007429636284"
```

Returns full product JSON including title, ratings, orders, variants with per-SKU pricing, images, shipping info, and store details.

**From the Python pipeline:**
```python
import requests

def get_aliexpress_product(product_id: str) -> dict | None:
    try:
        r = requests.get(
            "http://localhost:3001/product",
            params={"id": product_id},
            timeout=30  # Puppeteer can be slow — give it time
        )
        r.raise_for_status()
        return r.json()
    except Exception as e:
        print(f"AliExpress scraper error: {e}")
        return None
```

---

## Pulling upstream updates

When the upstream library ships changes you want:

```bash
git fetch upstream
git merge upstream/master
# No conflicts expected — we only added files, never touched theirs
git push origin feat/bambeso-wrapper
```

---

## Repo structure

```
aliexpress-scraper/
  server.js      ← Bambeso HTTP wrapper (our addition)
  BAMBESO.md     ← This file (our addition)
  index.js       ← upstream
  src/           ← upstream
  package.json   ← upstream (not modified)
  ...
```
