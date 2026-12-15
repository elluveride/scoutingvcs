# Roadmap

- [x] Email the project owner when a new scout profile is created; verified with a real signup and confirmed send.

- [x] Reload prompt when a new published version is ready; verified against a simulated new version.
- [x] Shot counts and accuracy in the Spreadsheet; Auto/TeleOp shot totals, accuracy and per-match trend on each team page.
- [x] Security: maintenance functions locked to the scheduler, profile creation hardened; scan clean.

- [x] Fix pit photo upload rejection; verify save/reload/replacement and non-admin own-team uploads with cross-team uploads blocked.
- [x] Increase total shots with every increase in shots made; tested in the scouting form.

- [x] Replace Match Scout hive inputs with custom BIOBUZZ shots attempted/made; preserve scoring and check API availability.

- [x] Test authenticated FTC rankings, scores, schedules, and Pit Display refresh/fallback.
- [x] Add MCP discovery under .well-known and verify generated MCP metadata (7 tools); hosted activation awaits republishing.

- [x] Add event search and apply shared Apex Scout branding to scouting, dashboard, and admin screens.

- [x] Apply Airstrike Laser headings and refresh the Apex Scout logo and app icons.

- [x] APEX SCOUT wordmark logo (PMS 293 blue), replace favicon + splash/PWA icons
- [x] PitDisplay: use real FTC rankings instead of "last scored + 1" fallback
- [x] Agent integrations (MCP server) with Supabase OAuth — `mcp-oauth` deployed,
      `/mcp/consent` wired, tables live. Publish to refresh the `/mcp` manifest.
- [x] Weekly Wednesday housekeeping scheduled (match archive 09:00 UTC,
      agent-insight purge 09:30, MCP code purge 09:45)
- [x] Pit Scout collects "Scores Depot"
- [ ] Finish VCS brand pass on authenticated app screens + dashboard (no leftover red)
- [ ] Next-season config + match_entries field change — blocked: the 2026-27 game's
      scoring actions are not defined anywhere in this repo yet. Add
      `src/seasons/<game>.ts` and point `CURRENT_SEASON` at it once known, then
      archive the DECODE entries before changing `match_entries`.
