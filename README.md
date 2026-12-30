# Zanskar Thema Tour website

Travel website and admin panel for Zanskar Thema Tour, Leh, Ladakh.

Built with Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Framer Motion, MySQL 8, Prisma 7, Zod and React Hook Form.

## Run it on your computer

You need Node.js 20.19 or newer and MySQL 8.

```bash
npm install
npm run db:dev        # terminal 1, leave running
npm run db:deploy     # terminal 2: create the tables
npm run db:seed       # starting content
npm run admin:create  # asks for your name, email and password
npm run dev           # http://localhost:3000
```

`npm run db:dev` only writes a `.env` file if there is none.

After this first setup, `npm run dev` is enough: it starts the database too. If a page says "pool failed to retrieve a connection", the database is not running. Stop the site and run `npm run dev` again.

`npm run db:dev` starts a private MySQL server on port 3307 with its data in `.dev-mysql/`, and writes a `.env` file if there is none. It does not touch a MySQL service you already have. To use your own server instead, skip it, copy `.env.example` to `.env`, and create the database:

```sql
CREATE DATABASE zanskar CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

The admin panel is at `/admin`.

## Add photographs

**In the admin panel (easiest).** Upload on any package, destination, activity, trek, article or page. JPG, PNG, WebP and AVIF up to 12 MB are accepted, resized and converted. Changes show at once.

**As files.** Put a file in `public/images/` with the name below, then run `npm run build` and restart. `.jpg`, `.jpeg`, `.png`, `.webp` and `.avif` all work. An image chosen in the admin panel takes priority.

| Where it appears | File |
| --- | --- |
| Homepage hero | `hero/home.jpg` |
| Homepage custom journey section | `hero/home-cta.jpg` |
| About page photo | `about/about.jpg` |
| Page headers | `hero/about.jpg`, `hero/packages.jpg`, `hero/destinations.jpg`, `hero/activities.jpg`, `hero/trekking.jpg`, `hero/transfers.jpg`, `hero/gallery.jpg`, `hero/blog.jpg`, `hero/contact.jpg`, `hero/faq.jpg`, `hero/offers.jpg` |
| Destinations | `destinations/zanskar-valley.jpg`, `suru-valley`, `leh-ladakh`, `nubra-valley`, `pangong-lake`, `hanle`, `tso-moriri-lake` |
| Kashmir destinations and packages | Use the photos in `gallery/kashmir-*.jpg`. Change them in the admin panel |
| Activities | `activities/sightseeing-tours.jpg`, `cultural-tours`, `photography-tours`, `trekking-and-hiking`, `customized-tours`, `customized-trekking` |
| Trekking page, while no treks are published | `trekking/customized-trekking.jpg` |
| Packages, treks, articles | `packages/`, `trekking/`, `blog/` followed by the URL slug |

Use landscape photos at least 2000 px wide for heroes. Until a photo exists, a neutral placeholder of the same size is shown.

## Content that needs your input

- **Destinations:** best time to visit, travel information, highlights, things to experience and FAQs are empty, and hidden, until you add verified details.
- **Kashmir packages and trek:** published with a short overview only. Add duration, itinerary, inclusions and exclusions.
- **Ladakh packages, blog, testimonials:** empty. Nothing was invented. Prices stay hidden unless you tick "Show price on the website" on a package.
- **Large photos:** a page header or homepage photo at least 1500 pixels wide fills the full width. Smaller photos are shown in a frame so that they stay sharp.
- **Google reviews:** copy real reviews in Admin, Reviews, and tick "This is a Google review". Paste the link to your listing in Admin, Settings. Until then the homepage shows a button to Google Maps.
- **Ladakh packages:** four outline packages without prices, days or photos. Complete them in Admin, Packages.
- **Offers:** add them in Admin, Special Offers. They appear on `/offers` and on the homepage, and disappear after the end date.
- **Videos:** a gallery item can have an MP4 or WebM video (up to 60 MB) as well as its photo.
- **Newsletter:** sign-ups are listed in Admin, Newsletter, with a CSV download. The site collects addresses; it does not send newsletters.
- **Google Analytics and Search Console:** paste the measurement ID and the verification code in Admin, Settings.
- **Please confirm:** Adventure Activities, Camping, City Tours, Water Sports and Luxury vehicle transfers were added from the project proposal with general wording. Edit or unpublish any you do not offer.
- **Drafts to review:** Pahalgam (needs a photo) and three gallery images (one carries another photographer's name, two show a clock tower that looks edited).
- **Photo rights:** confirm you may use every photo before launch.
- **WhatsApp:** buttons appear only after you set the number in Website Settings.
- **Privacy policy and terms:** starting drafts. Have them reviewed before launch.

## Run without a database (Vercel)

Leave `DATABASE_URL` empty and the site shows the content saved in `src/lib/content-snapshot.json`. The admin panel and the newsletter form are off. Set three environment variables **before** building, because the forms check them during the build:

| Name | Value |
| --- | --- |
| `SMTP_USER` | The Gmail address that sends the emails |
| `SMTP_PASSWORD` | Its 16-letter Google app password |
| `ENQUIRY_TO` | The address that receives enquiries |

Without them the forms open WhatsApp with the visitor's details. After changing a value, redeploy. When the site has its own domain, also set `NEXT_PUBLIC_SITE_URL`.

To change the content: put a `DATABASE_URL` back in `.env` (the earlier one is kept in `.dev-mysql/env-backup.txt`), run `npm run dev`, edit in the admin panel, run `npm run content:export`, then commit the changed files.

## Deploy to a server (VPS)

The site needs a Node.js server with a persistent disk, because uploads are stored as files.

1. Create a MySQL database and a user limited to that database.
2. Copy the project to the server and create `.env` from `.env.example`. Set `DATABASE_URL`, `NEXT_PUBLIC_SITE_URL`, `APP_SECRET`, the `SMTP_` values, and `UPLOAD_DIR` as an absolute path outside the project.
3. Install, set up and build. The build reads the database, so migrate and seed first.

   ```bash
   npm ci
   npm run db:deploy
   npm run db:seed
   npm run admin:create
   npm run build
   ```

4. Keep it running, for example with pm2: `pm2 start npm --name zanskar -- start`
5. Put nginx in front with HTTPS:

   ```nginx
   server {
     server_name www.zanskarthematour.com;
     client_max_body_size 65m;
     location / {
       proxy_pass http://127.0.0.1:3000;
       proxy_set_header Host $host;
       proxy_set_header X-Forwarded-Host $host;
       proxy_set_header X-Forwarded-Proto $scheme;
       proxy_set_header X-Forwarded-For $remote_addr;
     }
   }
   ```

   Redirect the address without `www` to the one with it. `X-Forwarded-For` matters: rate limiting uses it. Block port 3000 from the internet so nginx cannot be bypassed.

6. Submit `https://www.zanskarthematour.com/sitemap.xml` in Google Search Console.

**Updates:** `git pull && npm ci && npm run db:deploy && npm run build && pm2 restart zanskar`

**Backups:** back up the database (`mysqldump`) and the `UPLOAD_DIR` folder together. Deleting a record does not delete its uploaded file.

**Serverless hosts** such as Vercel have no persistent disk. Uploads would need object storage first: change `src/app/api/admin/upload/route.ts`, `src/app/media/` and `src/lib/images.ts`.

**More than one server:** pages are cached per server, so use a single instance or add a shared Next.js cache handler.

## Database changes

Edit `prisma/schema.prisma`, then run `npm run db:migrate -- --name what_changed` locally and commit the new folder in `prisma/migrations`. On the server, `npm run db:deploy` applies it.

Prisma is pinned to version 7 because version 8 supports only basic migrations on MySQL.

## Administrators

- `npm run admin:create` creates an administrator, or resets the password if the email exists. No password is stored in the code.
- **Editors** manage content and enquiries. **Administrators** also manage settings and users, and can delete enquiries.
- Sessions last 12 hours. Changing a password signs out other devices.

## How the code is organised

| Path | Purpose |
| --- | --- |
| `src/app/(site)` | Public pages |
| `src/app/admin` | Admin panel |
| `src/lib/admin/resources.ts` | Every content module and its fields. Forms, lists and validation are built from this file |
| `src/actions` | Server actions: enquiries, sign-in, admin changes |
| `src/lib/queries.ts` | Public database reads, limited to published content |
| `src/lib/seo.ts` | Metadata and structured data |
| `src/app/globals.css` | Colours, type and spacing |

Checks: `npm run lint` and `npm run typecheck`.
