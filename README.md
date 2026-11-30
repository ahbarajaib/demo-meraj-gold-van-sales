# Van Sales & Delivery Management — UI Prototype

A frontend-only, tablet-first demo for a Dubai wholesale business (spices, rice, oils, pulses, flours).
Built with **React 18 + TypeScript + Vite**. All data is dummy: no backend, database, auth, payments, Zoho or printer integration.

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build
```

## Deploy to GitHub + Vercel

1. Create a new GitHub repository and push this folder:
   ```bash
   git init && git add . && git commit -m "Van sales prototype"
   git branch -M main
   git remote add origin <your-repo-url>
   git push -u origin main
   ```
2. In Vercel: **Add New → Project → Import** the repository.
3. Vercel detects Vite automatically (build command `npm run build`, output directory `dist`). Click **Deploy** and share the generated link.

No `vercel.json` is needed: navigation is handled in app state, so there are no client-side routes to rewrite.

## Demo flow

- **Van Salesperson:** Start New Order → pick customer → catalogue → variant + quantity → cart → Confirm Order → invoice → Print.
- **Admin:** dashboard, products and variants, customers, vans, stock transfers, invoices, reports, users and audit logs.

## Project structure

```
src/
  data.ts            dummy products, variants, customers, vans, orders, transfers, audit log
  types.ts           shared TypeScript types and route names
  utils.ts           AED formatting, 5% VAT totals, van stock helpers
  store.tsx          React context: navigation, cart, customer, orders, toast
  hooks.ts           product and customer search/filter hooks
  components/        ui.tsx (Card, Badge, Table, Stepper, Bars, ProductImage…), Shell.tsx, Invoice.tsx
  screens/           Login, Sales.tsx (salesperson flow), admin/* (admin screens)
```

## Product photos

Photos are hot-linked from Wikimedia Commons (`Special:FilePath`) and need internet access. If an image fails to load, the app falls back to a coloured emoji tile. Images are free-licensed on Wikimedia Commons (several are CC BY / CC BY-SA, so credit the photographers if you use them beyond a demo); replace the `image` URLs in `src/data.ts` with your own product photos when ready.

Photo sources (Wikimedia Commons file names): Ground Cinnamon Powder and a Cinnamon Stick.jpg · Turmeric-powder.jpg · Basmati Rice India, raw.jpg · Bottle 1 liter Sunflower refined oil.jpg · 3 types of lentil.jpg · Ordinary chickpeas in a ceramic bowl.jpg · Whole wheat grain flour being scooped.jpg · Cumin seed whole.JPG
