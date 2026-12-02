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

## PULAAR port
- The original PULAAR SPA lives in src/pulaar and mounts client-only from src/routes/index.tsx; why: it relies on browser APIs and its own tab state.
- Ported files carry `// @ts-nocheck`; why: they were written for a looser tsconfig. Remove it when a file is properly typed.
- The original Express /api/* endpoints are re-created as server routes in src/routes/api using the Lovable AI Gateway (src/lib/pulaar-ai.server.ts); why: Workers cannot run the Express/Gemini server.
- The in-app Guide PULAAR (src/pulaar/components/AppHelpAssistant.tsx) streams plain text from /api/app-help with an app-feature prompt; why: answers questions about the app itself, separate from the Pulaar chat.
- Speech goes through /api/tts and /api/tts/stream (google/gemini-2.5-flash-tts, voice Charon, PCM16 for the stream); why: same voice and pronunciation rules as the Pulaar Explorer project, without the deprecated OpenAI TTS model.
- Camera/photo analysis is /api/vision (openai/gpt-6-astra, json_schema output); why: replaces the original Express vision endpoint.
- Keep the founder biography in one bilingual data module and render a shared honour section on Home and Heritage; why: both placements must preserve identical personal wording and reuse the existing speech player.
- Derive installable PNG icons, the Apple touch icon and the multi-resolution ICO from the same square master; why: installed apps and browser tabs must display a consistent brand mark.
- Interface translation uses a server function with the existing AI helper and the universal language catalog, including named languages; why: the port's former batch endpoint is absent and language selection must survive reloads without exposing secrets.
- Exclude personal tribute and founder sections from automatic interface translation; why: their exact bilingual wording must remain unchanged.
- Sadel uses one shared cinematic player and narration dataset on Home, Atlas and localities, with a lazy Three.js globe; why: media, captions and controls must remain consistent without importing WebGL during SSR.
- The 195-country registry is source-controlled reference data from mledoze/countries, with Wikipedia summaries and curated fallback; why: Atlas and related screens cannot depend on the missing original Express country endpoints.
- Account access is read through an authenticated server function and a read-only per-user access row initialized by a constrained RPC; why: clients must not extend trials or grant themselves paid access.
- Admin tools use SECURITY DEFINER RPCs gated by public.has_role(auth.uid(),'admin') with roles in public.user_roles; why: no service-role key in app code and no client-side admin checks.
- Founder admin email is granted the admin role by a trigger on email confirmation; why: her account did not exist yet and an unconfirmed sign-up must not gain admin.
