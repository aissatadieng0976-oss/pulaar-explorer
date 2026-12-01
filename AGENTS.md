<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Application rules
- The 16+ subscriptions (prices, Play product IDs and free trial in src/lib/explorer-rules.ts) are sold only through Google Play Billing: Digital Goods API inside the Play-installed Android app, verified and acknowledged server-side (play-billing.server.ts), no token or entitlement stored; never wire a web payment provider (Stripe, Paddle) or show a prompt inviting one; why: the founder sells on the Play Store with zero storage.
- Keep the first screen as the unframed voice surface centred on the founder's sphere image with modal account, parent and camera tools; this preserves the explicitly invisible experience.
- Use the bundled Live relay and hook for connection, delegation and bounded cleanup; SDK requests remain server-side with literal model slugs.
- Keep profile preferences and camera captures in memory only; no application table, file storage or browser persistence may store them.
- Require account authentication before starting paid AI sessions, and password reauthentication to open the account dialog; a UI flag is not an administrative role.
- Keep sensitive camera analysis disabled until an out-of-band privacy review is verified; never transmit images just to test the integration.
- Calculate currency sums in exact minor units separately by ISO currency; color is an observation, not proof of a denomination.
- Pulaar phrase translation: transcribe with openai/gpt-transcribe then stream openai/gpt-6-astra JSON output, behind requireSupabaseAuth; audio is never stored.
- Phrase playback uses Cedar (openai/gpt-4o-mini-tts) until its 2027-01-05 retirement, then google/gemini-2.5-flash-tts voice Charon; why: no current speech model offers Cedar.
- The orb reacts to `--voice-level` (0–1) set on the document root by the live voice hook and phrase playback; why: one visual signal for both voices.
- Spoken language is auto-detected by the live model from the first words (no language setting); replies follow the detected language; why: zero manual setup.
- Phrase themes are voice-only (no difficulty levels): the live instructions embed the phrase catalogue from src/lib/pulaar-phrases.ts; why: the screen stays free of menus.
- Absolute privacy: no conversation, transcript, photo, generated image or audio is persisted (DB, file storage, local/session storage, IndexedDB); ephemeral state is wiped at end of reply, camera close, and pagehide/hidden; why: founder's zero-history rule, enforced by src/test/privacy.test.ts.
- Deaf & hard-of-hearing mode: in-memory toggle (ear icon); relay emits ephemeral app.caption events and appends deaf-mode instructions via app.context; captions show only the current reply and auto-clear; why: text-free screen by default, zero history.
- Cultural readings (letter, tribute) are translated faithfully chunk by chunk server-side into the requested/spoken language (device language on icon tap), French text read as-is; captions only in deaf mode; why: universal, verbatim reading with zero storage.
- Live listening is kept permanently on while signed in: auto-start on load, restart on first touch, on return to the app and after unexpected disconnects (exponential backoff ≤30 s); only logout, headset pause or parent Stop end it; why: fully hands-free use.
- Strict moderation: every AI prompt is prefixed with `moderationRules` and inputs, outputs and image subjects pass the fail-closed multilingual `isUnsafe` check (src/lib/moderation.server.ts, keyword list first), generated images get a vision check and live speech is muted client-side on a keyword hit (`app.moderation.mute`); blocked content yields only the fixed refusal sentence; why: founder's zero-tolerance safety rule, tested in src/test/moderation.test.ts.
- Regional Pulaar/Fulfulde forms live in src/lib/pulaar-variants.ts; variantGuide() feeds both the live and fallback voice prompts; why: one list native speakers can correct.
- Android packaging is a PWABuilder TWA: public/manifest.webmanifest is the manifest source with an identical copy at public/manifest.json (both linked; PWABuilder probes /manifest.json; src/test/manifest.test.ts keeps them equal), vite-plugin-pwa only generates /sw.js (app files, no user content), registered solely by src/lib/register-service-worker.ts and never in preview; package ID app.pulaarexplorer.twa, each signing fingerprint listed in public/.well-known/assetlinks.json; why: Play Store build without stale previews.
- The live voice never speaks a waiting phrase and delegates only tool work; why: founder wants direct, uninterrupted replies.
- Author pages (/auteurs, /auteurs/$slug) are text pages outside the voice screen, reached by the book icon; cards live in src/lib/authors.ts in French with sourced quotes kept in their original language, and are translated on demand by position (cardTexts/indexTexts) through the authenticated translateAuthor server function, in memory only; why: sourced content, any language, zero storage.
