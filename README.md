# PrintWorks3D

An online store for 3D-printed products: customers browse a catalog, inspect each
item as an interactive 3D model, preview it in different filament colours, and
place an order — or upload their own model and ask for a quote.

The storefront is in Hebrew with a full right-to-left layout; prices are in ILS.

## Features

**Storefront**

- Catalog with category and price filters, search, and sorting
- Product page with a photo gallery and an in-browser 3D viewer for the product's GLB model
- "View in your space" AR mode on phones
- Filament colour picker that recolours the printable parts of the model live
- Cart that survives page reloads, and guest checkout (no account needed)
- "Send us your model" form: upload a 3D file (STL, OBJ, 3MF, STEP, GLB) and request a quote
- Order confirmation email to the customer and a notification to the shop owner
- Responsive layout, from phones to desktop

**Admin panel**

- Password login with JWT sessions
- Create, edit and delete products and categories
- Upload product photos and 3D models (up to 100 MB)
- Review incoming orders and custom print requests and move them through statuses

## Tech stack

| Layer    | Technology                                                           |
| -------- | -------------------------------------------------------------------- |
| Frontend | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4        |
| 3D       | three.js, React Three Fiber, drei, Google `<model-viewer>` for AR    |
| Motion   | Framer Motion                                                        |
| Backend  | NestJS 11, Prisma 5, PostgreSQL 16                                   |
| Email    | Resend                                                               |
| Infra    | Docker Compose for development, production Dockerfiles for Railway   |

## Architecture

```
browser ──► frontend (Next.js, :3000) ──► backend (NestJS, :3001) ──► PostgreSQL
                  /api/*, /uploads/* are proxied          └─► uploads volume (photos, models)
```

The browser only ever talks to the frontend. Next.js proxies `/api/*` and
`/uploads/*` to the backend, so the API is never exposed directly and no CORS
setup is needed.

Some decisions worth pointing out:

- **Orders snapshot the price and title** of each item at purchase time, so
  editing or deleting a product later never rewrites order history.
- **Totals are computed on the server** from current prices; the client only
  sends product ids and quantities.
- **Creating a product with its files is atomic**: the record, photo and model
  are saved together, and uploaded files are removed again if the database
  write fails.
- **Design tokens**: every colour comes from one `@theme` block in
  `frontend/app/globals.css`, so the palette can be changed in one place.
- **Production refuses to start without a JWT signing secret**, instead of
  falling back to a default.

## Running locally

Requires Docker.

```bash
# 1. Backend settings — set ADMIN_PASSWORD inside the file
cp backend/.env.example backend/.env

# 2. Install backend dependencies (the source folder is mounted into the container)
docker-compose run --rm --no-deps backend npm install

# 3. Start PostgreSQL, the API and the storefront
docker-compose up -d

# 4. Create the database tables
docker-compose exec backend npx prisma migrate deploy
```

Then open:

- Storefront — http://localhost:3000
- Admin panel — http://localhost:3000/admin (the password is `ADMIN_PASSWORD` from `backend/.env`)

The database starts empty: add a category and a product in the admin panel to
see them in the catalog. Without a `RESEND_API_KEY`, emails are written to the
backend log instead of being sent.

## Deployment

Each service has a `Dockerfile.prod` and a `railway.json`. The intended layout
is three services: PostgreSQL, the backend (private, with a persistent volume
mounted at `/app/uploads`) and the frontend (the only public one).

- The backend applies pending migrations on start.
- The frontend needs `BACKEND_URL` at build time, because the proxy rules are
  compiled into the build.
- Required variables are listed in `backend/.env.example`.

## Project structure

```
backend/
  prisma/            schema and migrations
  src/
    products/        catalog, photo and model uploads
    categories/
    orders/          guest checkout, order statuses
    custom-requests/ "send us your model" submissions
    auth/            admin login, JWT guard
    mail/            email templates and sending
frontend/
  app/
    page.tsx         landing page
    catalog/         catalog with filters
    products/[slug]/ product page with 3D viewer
    cart/            cart and checkout
    custom-request/  upload-your-model form
    admin/           admin panel
    components/      shared UI, 3D viewers
    lib/             API clients, cart state
```
