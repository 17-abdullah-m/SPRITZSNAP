# SpritzSnap

SpritzSnap is a static storefront for exploring 47 scent diffuser models for homes, vehicles, workspaces, and commercial spaces. It uses plain HTML, CSS, and JavaScript and runs without a build step.

## Run locally

From the repository root, start a static server with Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open [http://127.0.0.1:8000](http://127.0.0.1:8000) in your browser.

## Explore the site

- [Home](dist/index.html) opens with a slideshow and quick links.
- [Catalog](dist/collection.html) lets you search, filter, and sort machines, preview branded packaging, and leave a rating or review.
- [Product page](dist/product.html?model=GAS-301HF) shows a model photo and lets you select a quantity and add it to your bag.
- [Buyer’s guide](dist/guide.html) helps you browse models by setting.
- [Shopping bag](dist/bag.html) lets you change quantities and remove items.
- [Quote checkout](dist/checkout.html) creates a downloadable quote request listing the models and quantities in your bag.

**Ask SpritzSnap** is a catalog-based assistant that helps you find models, browse by space, and locate packaging and checkout. The slideshow and interface animations respect your system’s reduced-motion preference.

## Checkout and browser data

Checkout prepares a quote request for you to share. Live payments and order submission are not configured. Bag contents and reviews are saved in the browser. Assistant conversations stay in the current page.

## Source files

| Path | Purpose |
| --- | --- |
| [`dist/catalog.js`](dist/catalog.js) | Model names, categories, and image paths |
| [`dist/assets/`](dist/assets/) | Machine and lifestyle images |
| [`dist/style.css`](dist/style.css) | Shared layout, design, and motion |
| [`dist/cart.js`](dist/cart.js) | Shopping bag storage and counts |
| [`dist/advisor-answers.js`](dist/advisor-answers.js) | Catalog assistant responses and links |
