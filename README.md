# Vikky Podiyam portfolio

The frontend lives in `frontend/` (`index.html`, `style.css`, `script.js`, and the content editor). The separate Node.js backend in `backend/` serves those pages, protects the editor, and stores portfolio content in `backend/data/content.json`.

## Run it locally

1. Install Node.js 20 or newer.
2. Copy `.env.example` to `.env` and replace `ADMIN_PASSWORD` with a private password of at least 12 characters. Keep `.env` private; it is ignored by Git.
3. In this project folder, run `npm start`.
4. Open `http://127.0.0.1:3000` for the portfolio and `http://127.0.0.1:3000/admin.html` to edit it.
5. Sign in with the password from `.env`. From the admin editor you can update profile and contact details, add/edit/remove projects, and move projects up or down to change their display order. Choose **Save all changes** to store updates on disk; the embedded editor refreshes the public page after saving. The editor supports up to 30 projects, and live demo/social links must use HTTPS.

## Contact form email delivery

The contact form sends messages through the Resend API using `EMAIL_FROM` as the sender and `CONTACT_EMAIL` as the recipient. For testing, use `Portfolio <onboarding@resend.dev>` and `vikkypodiyam25@navgurukul.org`. The visitor's email is set as `reply_to` and included with their name, subject, and message in the email body. The form reports success only after Resend accepts the message. To send from a custom domain or to other recipients, verify that sender domain in Resend. Keep `RESEND_API_KEY` server-side and never commit it.

For the deployed Render site, set `RESEND_API_KEY`, `EMAIL_FROM`, and `CONTACT_EMAIL` under the service's **Environment** settings and redeploy. Local `.env` values are not uploaded to Render. Check the service logs if Resend rejects a message; the browser also reports the provider's error.

The first server start creates `backend/data/content.json` with the current portfolio copy and project cards. The editor can update this file through the browser; no source-code edits are needed for regular content changes. Back up this JSON file periodically.

## Deployment

The repository includes a Render Blueprint in `render.yaml`. It creates a Node.js web service, sets `HOST=0.0.0.0`, and mounts a persistent disk at `/var/data` so admin edits survive deploys. Render persistent disks require a paid web service; review the plan and disk price in Render before creating the service. The service gets HTTPS and a `onrender.com` URL.

To deploy, push this project to a GitHub repository (keep it private if desired), connect that repository to Render, and create the service from the Blueprint. Set the prompted `ADMIN_PASSWORD` (12+ characters) and `RESEND_API_KEY` secrets in Render; `EMAIL_FROM` and `CONTACT_EMAIL` are configured in the Blueprint and can also be changed in service Environment settings. Do not upload `.env`. After the first deploy, open `/admin.html`, sign in, and save the current portfolio content; the JSON store is intentionally git-ignored and is created on the persistent disk. The admin session lasts up to eight hours and resets on server restart. The server marks the admin cookie `Secure` when `NODE_ENV=production`.

The editor session is held in server memory and lasts up to eight hours; signing in again after a server restart is expected. Do not put `.env` or the data store in a public repository.
