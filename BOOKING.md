# Booking deployment

The booking system uses the existing Cloudflare Worker and one D1 database on the Workers Free plan. It needs a Worker deployment with bindings. The original drag-and-drop static ZIP has no backend.

## Production setup

Run these commands from this project directory in a terminal with Node.js 24+ and npm. Use your own Cloudflare login and select the account containing your existing Worker. Keep the account on Workers Free.

```powershell
Copy-Item wrangler.example.jsonc wrangler.jsonc
npx wrangler@4.176.0 login
npx wrangler@4.176.0 d1 create wrappedbypav-bookings
```

Replace `REPLACE_WITH_DATABASE_ID` in `wrangler.jsonc` with the returned ID. The Worker name `codex` matches the live `codex.wrappedbypav.workers.dev` site. Change it only if you intend to deploy to a different Worker.

```powershell
npx wrangler@4.176.0 d1 execute wrappedbypav-bookings --remote --file booking.sql
npx wrangler@4.176.0 secret put OWNER_BOOKING_KEY
node build.ts
npx wrangler@4.176.0 deploy
```

At the secret prompt, paste a random key of at least 32 characters from a password manager and keep a copy there. Use that same key at `/owner/`. Keep the key out of chat, URL parameters, source files, and ZIPs. The browser only holds it while the dashboard is unlocked. Rotate it by updating the Worker secret.

## Accept and manage appointments

1. A customer submits their details, services and preferred date from the homepage. They save the private status link displayed after the database confirms receipt.
2. Open `/owner/`, unlock the dashboard, and review the Pending list. Set the actual start and end in Europe/Dublin time. Approve or decline the request. Overlapping approved appointments are rejected, including when two approval requests arrive together.
3. Customers revisit their link to see the decision. There are no automated notifications. Use the contact details in the dashboard if you want to notify a customer directly.
4. Use the Approved filter to find and cancel an appointment when needed.

After deployment, submit a test request with dummy details, approve it and confirm the time on the status page, then cancel it. Use the Cloudflare dashboard to remove the test row from D1 when finished. Review your privacy copy and retention period before accepting real customer details. The D1 database holds personal details, so restrict account access and avoid exporting records to shared folders.

## Free limits

No paid email, SMS, account provider or payment service is required. Workers Free has 100,000 dynamic requests per day. D1 Free includes 5 million rows read and 100,000 rows written per day, with 5 GB of total storage. Queries can stop until limits reset. The Worker also rate-limits public booking calls and invalid owner-key attempts.

- [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/)
- [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/)
