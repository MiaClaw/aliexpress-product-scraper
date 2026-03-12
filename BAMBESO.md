# Bambeso — AliExpress Scraper Wrapper

This is a fork of [sudheer-ranga/aliexpress-product-scraper](https://github.com/sudheer-ranga/aliexpress-product-scraper) with a single addition: `server.js`, a minimal HTTP wrapper that lets the Bambeso Python pipeline call the scraper over localhost.

**Only `server.js` and `BAMBESO.md` are ours. Everything else is the upstream library — don't modify it.**

---

## Setup

**Requirements:** Node v24+

**1. Install the library's dependencies:**
```bash
pnpm install
```

**2. Install express (wrapper dependency — separate from the library):**
```bash
npm install express
```

**3. Start the service:**
```bash
node server.js
```

The service starts on port `3001` by default. Override with `PORT=xxxx node server.js`.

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
