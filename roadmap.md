# Roadmap

## Site redesign (redesign-existing-projects skill)
- [x] Public pages: tokens (light cream + green, single accent), flat surfaces, motion curve, Phosphor icons, floating nav, hero, cards, footer, copy
- [x] Arabic font: IBM Plex Sans Arabic + Manrope for Latin
- [x] Admin panel: shared tokens, fonts, buttons and Phosphor icons applied (not visually checked: needs an admin sign-in)

## Admin on phones
- [x] Bottom tab bar, bottom action bar, product cards instead of the table, touch-sized controls (checked at 320, 390, 768, 1280)
- [x] Site-wide price switch wired to customer pages and turned off

## Security baseline (20 checks)
- [ ] Audit each check with evidence and report pass/fail/unverified
- [ ] Patch vulnerable dependencies and synchronize lockfiles
- [ ] Add strict script policy, anti-framing and safe error responses
- [ ] Make administrator TOTP available and close obsolete public signup UI
- [ ] Validate image contents, types, extensions and sizes on the server
- [ ] Add durable request limits (owner approved custom solution)
- [ ] Test visitor, unrelated account and administrator paths
- [ ] Verify custom email DNS and document backup/restore evidence blockers
- [ ] Receive deep security scan results (background scan)
