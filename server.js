/**
 * Bambeso — AliExpress Scraper HTTP Wrapper
 * ------------------------------------------
 * Wraps the aliexpress-product-scraper library in a minimal Express server
 * so the Python pipeline can call it over localhost via a simple HTTP GET.
 *
 * Usage:
 *   node server.js
 *
 * Endpoints:
 *   GET /product?id=<aliexpress_product_id>
 *   GET /health
 *
 * The product ID is the number in any AliExpress product URL:
 *   https://www.aliexpress.com/item/1005007429636284.html  →  1005007429636284
 */

import express from 'express'
import scrape from './index.js'

const app = express()
const PORT = process.env.PORT || 3001

// ── Health check ─────────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
    res.json({ status: 'ok', service: 'aliexpress-scraper' })
})

// ── Product detail lookup ─────────────────────────────────────────────────────
app.get('/product', async (req, res) => {
    const { id } = req.query

    if (!id) {
        return res.status(400).json({ error: 'product id required — pass ?id=<product_id>' })
    }

    // Strip anything that isn't a digit (handles full URLs being passed accidentally)
    const productId = id.replace(/\D/g, '')
    if (!productId) {
        return res.status(400).json({ error: 'could not extract a numeric product id from input' })
    }

    console.log(`[scraper] fetching product ${productId}`)

    try {
        const data = await scrape(productId, {
            reviewsCount: 5,  // keep light — we only need supplier signal, not full reviews
        })
        console.log(`[scraper] ✓ ${productId} — ${data.title?.slice(0, 60)}`)
        res.json(data)
    } catch (err) {
        console.error(`[scraper] ✗ ${productId} — ${err.message}`)
        res.status(500).json({ error: err.message, productId })
    }
})

// ── Start ─────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
    console.log(`[scraper] AliExpress scraper service running on :${PORT}`)
    console.log(`[scraper] Health: http://localhost:${PORT}/health`)
    console.log(`[scraper] Usage:  http://localhost:${PORT}/product?id=1005007429636284`)
})
