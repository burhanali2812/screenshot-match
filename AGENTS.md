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

## Customer prototype architecture
- Keep customer session and request history in the shared ProntoProvider; the explicitly simulated prototype must preserve details across client navigation without implying server persistence.
- Use independent TanStack content routes and an unnested request-detail route; every page shares AppShell while detail pages must not render inside the request list.
- Keep workflow limits, reservation timing, safety classification and charge calculations in the browser-safe ProntoGo domain module and cover them with focused tests.
- Define visual styling in the global semantic design system and serve generated photographs through Lovable asset pointers; this keeps customer screens consistent and media out of the source repository.
- Shop Discovery data, filters, quick-access and recommendation ranking live in src/lib/shops.ts with tests; it stays separate from service requests and provider offers, as the product brief requires.
- Weather signals for shop recommendations are demonstration data until a weather integration is connected; never present them as live.
