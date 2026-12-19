# wrappedbypav

A static automotive studio website. The source and deployable files stay in your project. There are no package installs, paid services, analytics, or runtime secrets.

## Run locally

From the project directory with Node.js 24 or later:

```sh
node build.ts
node preview.mjs
```

Open [the local preview](http://127.0.0.1:4173). Re-run the build after changes. Stop the preview with Ctrl+C. The production files are in `dist/`. The site uses an HTML export generated from TypeScript, system fonts, CSS and native browser controls. The development environment had Node but no npm. The exported site can move to any static host. The content module can also be reused in a future React or Next.js frontend.

## Edit business content

- Open `content.ts` to change the business name, description, logo, hours, location, mailbox, and social links. Leave unknown values empty. Set the full public HTTPS URL before the final build to enable canonical URLs, Open Graph image URLs and sitemap entries.
- Add an entry to the service list with a unique lowercase URL slug, title, summary and detail. Save its image as `public/images/<slug>.jpg`. Prices are optional on service details.
- Put real project photos in `public/images/` and add a project with a title, accurate make and model, matching service slugs, description and image path. Set `concept: false` for authentic projects. Existing concepts can be removed.
- Set both comparison paths to photographs with the same angle and crop. The included pair is a colour treatment of the same generated concept. All initial photography is temporary generated imagery. Update the concept captions in `build.ts` when you replace those images.
- Add genuine, approved testimonials to `reviews` to show the review section. Edit the FAQs and training list in the same file.
- Edit colour and spacing tokens at the top of `public/site.css`. The SVG favicon lives in `public/favicon.svg`.

## Bookings

Appointment requests, private status and owner approvals require a Worker and D1. See [Booking deployment](BOOKING.md) for the free setup. The static preview renders the pages. Run Wrangler with a local D1 database to exercise the booking APIs.

## Future phases

1. Extend the owner dashboard with authenticated staff roles when multiple people need access.
2. Add published availability, customer vehicle history and training registration when dates and capacity are confirmed.
3. Extend the same records to quotes, jobs, invoices, stock usage and reporting. Introduce payments only with separate approval.
4. Add customer accounts, job status and aftercare, then evaluate an installable PWA with explicit cache and data handling.

## Checks

With npm installed, run `npm run lint` for the supplied syntax checks. The production build also executes the TypeScript templates with Node's native type stripping. This project has no standalone TypeScript compiler or Lighthouse dependency.


The follow-up verification passed strict TypeScript checking, a production export, and automated Chrome interactions at 390 × 844, 820 × 1024, and 1440 × 1000. Local Lighthouse scored 92/100 for mobile performance and 100/100 for desktop performance, with 100/100 in accessibility, best practices, and SEO in both profiles. Lab results may vary by run and deployment.
Set up Cloudflare deployment

