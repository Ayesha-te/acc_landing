# Accounting Pro: landing page

Static marketing site built with Vite (plain HTML, CSS and JavaScript).

```
npm install
npm run dev
npm run build     # output in dist/
```

## Settings

Set these as environment variables on the host, or in a local `.env` file, before building.

| Variable      | Purpose                                                        | Default                                  |
| ------------- | -------------------------------------------------------------- | ---------------------------------------- |
| `SITE_URL`    | Public address, used for canonical, social image and sitemap   | Vercel production domain, if on Vercel   |
| `APP_URL`     | Where "Sign in" and the plan buttons go                        | `https://acc-frontend-omega.vercel.app`  |
| `CONTACT_URL` | Sales link (`mailto:` or WhatsApp) for the custom-priced plans | Not set: those buttons go to the app     |
