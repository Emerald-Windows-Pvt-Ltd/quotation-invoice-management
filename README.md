# Emerald Windows — Quotation & Invoice Management

A complete, standalone quotation and invoice manager for a window manufacturing
and installation business. Built with **Next.js App Router**, **Tailwind CSS** and
**SQLite + Prisma**, so it runs locally with no cloud services, API keys or paid
dependencies.

The UI uses the Emerald Windows brand palette — primary emerald `#059669`, white
cards, slate text and subtle borders — and every quotation and invoice has a clean
A4 print stylesheet for printing or saving as PDF.

---

## Quick start (Windows PowerShell)

> This machine blocks `npm.ps1`, so always use `npm.cmd` / `npx.cmd`.

```powershell
npm.cmd install
npm.cmd run setup
npm.cmd run dev
```

Open <http://localhost:3000>.

On macOS / Linux:

```bash
npm install
npm run setup
npm run dev
```

### Demo staff login

| Field    | Value                        |
| -------- | ---------------------------- |
| Email    | `sales@emeraldwindows.com`   |
| Password | `emerald123`                 |

The credentials are also shown on the login card and pre-filled on `/login`.

Public share links for individual quotes and invoices **do not** require a login
(see [Shareable documents](#shareable-documents)).

---

## What `npm.cmd run setup` does

The setup command is safe to re-run:

1. Creates `.env` with `DATABASE_URL="file:./dev.db"` if it is missing.
2. Runs `prisma generate`.
3. Runs `prisma db push` to create the SQLite database and schema.
4. Runs the seed script (`prisma/seed.ts`), which **resets** existing demo data.

The database is stored locally at `prisma/dev.db` and is ignored by Git.

To reset the demo data later:

```powershell
npm.cmd run db:reset
```

> `db:reset` and `setup` replace all local data with the demo quotations and invoices.

---

## Features

### Dashboard (`/`)
- Summary cards for **Total Quoted Value**, **Pending Quotations**, **Total
  Invoiced Amount** and **Unpaid / Due Invoices**.
- Recent quotation and invoice lists.
- Quick actions: **View / Print**, **Convert to Invoice**, **Mark Paid**.

### Quotations (`/quotations`, `/quotations/new`)
- Customer name, phone, email and site address.
- Multi-line window item builder with:
  - Window type: Sliding, Casement, Tilt & Turn, Bay Window, French Door.
  - Frame: uPVC, Thermal-Break Aluminum, Timber-Clad.
  - Glass: Single Glazed, Double Glazed, Tinted / Acoustic.
  - Width and height in feet with automatic area (`sq. ft.`).
  - Auto-suggested, staff-editable rate per sq. ft.
  - Quantity and auto-calculated line total.
- Installation fee, discount and GST/tax percentage.
- Live subtotal, taxable amount, GST and grand total.
- Auto-generated quote IDs (`QT-2001`, `QT-2002`, ...).
- Status management: Draft, Sent, Approved, Rejected.
- **Convert to Invoice** for sent/approved quotations, copying the customer and
  every line item into a new invoice (`INV-3001`, `INV-3002`, ...).

### Invoices (`/invoices`, `/invoices/[id]`)
- Search by customer name or invoice ID.
- Status filters: All, Unpaid, Partially Paid, Paid (with counts).
- Payment status, payment mode (Bank Transfer, UPI, Card, Cash) and partially
  paid amount recording.
- Mark-paid quick action from the dashboard and invoice list.
- Overdue balance indicator.

### Printable documents (`/quotations/[id]`, `/invoices/[id]`)
- Professional branded header, bill-to and site address.
- Itemized window dimensions, area, quantity, rate and line totals.
- Discount, installation, GST and grand total breakdown.
- Payment summary (paid, balance, mode) on invoices.
- Terms, warranty note, signature lines and footer.
- **Print / Save as PDF** button using `window.print()`.
- Dedicated `@media print` A4 styling hides navigation, action bars, forms and
  buttons.

### Staff login (`/login`)
- Lightweight cookie-based demo gate.
- Creating, editing, converting and payment actions are protected on both the page
  and API level.
- Read-only share views remain public.

### Automatic seed data
5 realistic quotations across Draft / Sent / Approved and 4 invoices across Paid /
Partially Paid / Unpaid, all with multi-window line items:

| Document | Customer        | Status          |
| -------- | --------------- | --------------- |
| QT-2001  | Aarav Mehta     | Approved        |
| QT-2002  | Priya Nair      | Sent            |
| QT-2003  | Rohan Kapoor    | Draft           |
| QT-2004  | Sunita Deshmukh | Approved        |
| QT-2005  | Vikram Iyer     | Sent            |
| INV-3001 | Aarav Mehta     | Paid            |
| INV-3002 | Sunita Deshmukh | Partially Paid  |
| INV-3003 | Vikram Iyer     | Unpaid          |
| INV-3004 | Ananya Rao      | Unpaid          |

---

## Shareable documents

Every detail page is a public read-only view. Open it by database ID, for example:

```
http://localhost:3000/quotations/1
http://localhost:3000/invoices/1
```

Use **Copy share link** on the document page to copy the current URL. Visitors can
print the document but cannot edit, convert or record payments without the demo
staff login.

---

## Printing to A4 / PDF

1. Open a quotation or invoice.
2. Click **Print / Save as PDF**.
3. Choose A4 paper.
4. In Chrome/Edge, choose **Save as PDF** as the destination.

Navigation, buttons, payment forms and banners are automatically hidden by the
print stylesheet, and page margins are set with `@page`.

---

## Scripts

| Command                 | Description                                            |
| ----------------------- | ------------------------------------------------------ |
| `npm.cmd run dev`       | Start the development server on port 3000              |
| `npm.cmd run setup`     | Create `.env`, generate Prisma, push schema and seed   |
| `npm.cmd run build`     | Production build                                       |
| `npm.cmd start`         | Start the production build                             |
| `npm.cmd run db:seed`   | Re-seed without resetting the schema                   |
| `npm.cmd run db:reset`  | Force-reset the database and re-seed                   |
| `npm.cmd run typecheck` | Run TypeScript checks                                  |

> When running the production build locally, use `npm.cmd run dev` for day-to-day
> work. `npm.cmd run build` followed by `npm.cmd start` also works.

---

## Tech stack

- **Next.js 15** (App Router, React Server Components, route handlers)
- **React 19**
- **Tailwind CSS 3**
- **SQLite** via **Prisma ORM 6**
- **TypeScript**
- No external auth, payment, email or cloud services

### Project structure

```
app/
  api/                  Login, quotations, conversion, invoice payment APIs
  invoices/             Invoice list + printable detail
  quotations/           Quotation list, new/edit form, printable detail
  login/                Staff login
  globals.css           Brand theme, components and @media print styles
components/             Forms, document parts, status badges and actions
lib/                    Prisma client, pricing, calculations, auth, formatting
prisma/
  schema.prisma         SQLite schema
  seed.ts               Demo quotations and invoices
scripts/ensure-env.mjs  Creates .env on first setup
```

---

## Calculation rules

- `Area = Width (ft) × Height (ft)`, rounded to 2 decimals.
- `Line total = Area × Rate per sq. ft. × Quantity`.
- `Taxable amount = Item subtotal + Installation fee − Discount`.
- `GST = Taxable amount × Tax %`.
- `Grand total = Taxable amount + GST`.
- All totals are recalculated server-side before saving, so the API does not trust
  client-submitted totals.
- Discount is capped at the item subtotal plus installation fee.

Default suggestions are based on frame material, glass type and window type. Staff
can override the rate on every line, and can click **Suggested ₹…** to restore the
suggestion.

---

## Notes & limitations

- Currency is Indian Rupees (INR) and the default tax is 18% GST, matching the demo
  data. Both the rate and tax percentage are editable per document.
- Authentication is intentionally lightweight for a local demo (single staff
  account, HTTP-only cookie, eight-hour session). Replace it with a real identity
  provider before exposing the app publicly.
- SQLite is perfect for a single-user/small-team local deployment. For a hosted
  multi-user deployment, move to PostgreSQL and add migration-based deployments.
- Company name, address, GSTIN and contact details live in `lib/company.ts`.

---

## Troubleshooting

**`npm : File ... npm.ps1 cannot be loaded`**
PowerShell execution policy blocks the `.ps1` shim. Use `npm.cmd` (and `npx.cmd`)
as shown above.

**Port 3000 is already in use**

```powershell
npm.cmd run dev -- -p 3001
```

**Login does not persist**
The app uses an HTTP-only demo cookie. Make sure cookies are enabled and use
`localhost` rather than an unusual hostname.

**Start fresh**

```powershell
npm.cmd run db:reset
```

If Prisma reports a locked database, stop the dev server, delete `prisma/dev.db`
and run `npm.cmd run setup` again.

---

Built for Emerald Windows — premium windows, doors and installation.
