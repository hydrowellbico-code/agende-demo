# AGENDES — Shopify store rebuild (Next.js + Liquid theme)

**Live demo: https://hydrowellbico-code.github.io/agende-demo/**

![Home page](docs/home.jpg)

A faithful rebuild of a Shopify store selling A5 leather planners, made for my portfolio, in two versions:

1. **Next.js front end** (`src/` folder) — the store rebuilt component by component and exported as a static site (the demo above).
2. **Shopify Online Store 2.0 theme** (`shopify-theme/` folder) — the same design converted into a Liquid theme that can be installed on a store.

## What was built

**Next.js site**
- Home: responsive hero (desktop / mobile image), featured collections, image + text blocks, scroll-triggered reveals.
- Collections and "Shop All": product grids with hover image and client-side sorting.
- Product pages: gallery with thumbnails and lightbox, quantity selector, accordions, sticky add-to-cart bar, "Pair it with" tabs.
- **"Build your Agenda" configurator** in 5 steps (agenda, pouch, whiteboard, mirror, inserts) with per-step rules, summary and bundled add-to-cart.
- Cart drawer + cart page (client-side React state), instant search, content pages (About, Contact, policy, shipping), VIP / waitlist popup.

**Shopify Liquid theme (OS 2.0)**
- 21 sections (`header`, `hero`, `featured-collection`, `main-product`, `main-collection`, `cart-drawer`, `build-your-agenda`, `pair-it-with`, `contact-form`…), header/footer groups in JSON.
- Reusable snippets: `product-card`, `product-price`, `colour-swatches`, `preorder-date`, `localization-form`, `meta-tags`, `icon`.
- 16 JSON templates (product, collection, collection list, cart, search, blog, About / Contact / Promise / Build your Agenda pages, 404, password).
- `settings_schema.json` (logo, colors, cart, social networks, preorder) editable in the Shopify theme editor.

## Stack

Next.js 16 (App Router, static export) · React 19 · TypeScript · CSS Modules · Shopify Liquid · Online Store 2.0 (sections, blocks, JSON templates)

## Run locally

```bash
npm ci
npm run dev
```

## Demo notes

- Checkout disabled: no purchase is possible and no form sends any data.
- Free fonts used in place of the brand's licensed fonts.

---

> Rebuilt for portfolio purposes only; the brand and its content belong to their respective owners.
