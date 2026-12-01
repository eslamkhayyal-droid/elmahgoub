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
