<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Architecture rules

- Visitors never touch storage or the settings/inquiry tables directly: public images go through `/api/public/media`, settings through `getPublicSettingsFn`, inquiries and complaint photos through `src/lib/inquiries.functions.ts`. Why: keeps guest database and storage access closed so only validated server code writes or reveals data.
- Design tokens live in `src/styles.css`; customer and admin UI use Phosphor icons (`@phosphor-icons/react`), the `ease-brand` curve and flat `surface-card` panels. Why: one visual system from the redesign audit; no lucide in app code, no background gradients.
- The Android app (Capacitor) loads the live site through `server.url` in `capacitor.config.ts`; `mobile-shell/` holds only the redirect and offline pages, and no web build is bundled into the APK. Why: the site is server-rendered, so bundled files rendered a white screen and could not reach server functions.
- Push notifications are sent through the Firebase Cloud Messaging connector gateway in `src/lib/notifications.functions.ts`, never with a service-account secret or direct `fcm.googleapis.com` calls. Why: keeps Google credentials out of project secrets and code.
- `android/app/google-services.json` is committed and both Android workflows build from it (the `GOOGLE_SERVICES_JSON_BASE64` secret is only a fallback). Why: the owner builds from a phone and asked for no manual GitHub secret step; this file ships inside every APK and is not a private key.
- The app download button points at `/api/public/app-download`, which streams the APK from the fixed `app-latest` GitHub release that both Android workflows overwrite on every build, falling back to the repo's latest release (repo set in `src/lib/app-download.server.ts`). Why: the link and file name stay the same while the file updates itself, with no manual upload.
- Whether a price is public is decided only by `pricesShown(settings, product)` in `src/lib/pricing.ts` (site-wide `show_prices` switch, then the product's own `price_hidden`); cards, the product page, its JSON-LD offers and the price filter and sort all call it. Why: one switch in settings must hide every price path at once.
- Admin pages render inside `AdminShell`, whose `.admin-ui` scope in `src/styles.css` sets flat buttons and 44px controls below `lg`; page actions go in its `actions` prop (a bottom bar on phones) and phones use the bottom tab bar instead of the sidebar. Why: touch sizing for the admin without changing customer page controls.
- Security headers and a per-request script nonce are applied at the server entry; development keeps only the preview integration exceptions. Why: all rendered responses need the same protection without breaking SSR or the editor.
- Public request limits use atomic, service-only database counters with hashed network identifiers, not worker memory. Why: limits must survive restarts and simultaneous requests.
- Image uploads pass through server functions with signature, MIME, extension and size checks; admin TOTP uses the auth provider. Why: browser checks cannot enforce upload safety or second-factor access.
