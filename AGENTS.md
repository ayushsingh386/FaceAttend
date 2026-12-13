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
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## FaceAttend architecture
- Keep protected staff pages under `_authenticated` and enforce permissions with database RLS; navigation guards alone are not authorization.
- Store staff attributes in `profiles` and permissions in `user_roles`; only a verified owner-approved bootstrap identity receives the initial administrator role.
- Keep `has_role` caller-scoped: only administrators may inspect another user's roles, matching role-table read permissions; regression tests execute the migration in isolated PostgreSQL.
- Use shared TanStack Query options in `src/lib/data.ts` for live records and invalidate `faceattend` after writes so all dashboard metrics stay consistent.
- Run face-api only from browser event handlers, with model weight assets on the CDN; never generate simulated recognition results.
- Initialize face-api's bundled TensorFlow backend before decoding model weights; prefer WebGL and fall back to CPU so devices without graphics acceleration do not require missing WASM files.
- Use `mark_attendance` to assign the campus date and timestamp, backed by student/day uniqueness, to prevent duplicate check-ins.
- Keep student photos in private storage and display signed URLs; biometric descriptors and personal data require an approved staff role.
- Keep calculations and export escaping in `src/lib/attendance.ts` with focused tests; report percentages use recorded session dates since student registration.
