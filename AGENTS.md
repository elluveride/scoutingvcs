# Project conventions

- Define heading typography through the shared CSS display token and Tailwind display family, with locally hosted WOFF2 assets included in PWA precaching, so headings stay consistent offline.
- Reuse the shared Apex Scout logo asset across screens and derive favicon and PWA sizes from the same artwork, so brand changes remain consistent.
- Generate the remote MCP function through the SDK Vite plugin; .well-known discovery advertises its canonical function URL and native OAuth issuer, never the app's HTML /mcp path.
- Exclude .well-known metadata from PWA navigation fallback so OAuth discovery cannot return cached application HTML.
- Keep robot shot observations separate from official alliance scoring; hidden scouting counters remain in season transport/scoring definitions to preserve historical data.
- Store robot photos under the owning scouting team's folder, not the observed robot's number; online and offline uploads use the same path helper and private storage policies.- Announce new published versions only through the guarded service-worker wrapper's update event and a user-confirmed reload; never auto-reload, since scouts may be mid-form.
- Expose counted-but-unscored counters as `tracked` table columns and derive shot totals/accuracy from the shared shot-stats helper, so tables show them while score charts and rankings exclude them.
- Keep scheduled maintenance and restore database functions non-executable by client roles; they run from the scheduler only.
- Send new-scout owner alerts from the profile-creation trigger through `notify-new-scout`; revalidate fresh profiles server-side and use the profile ID for idempotency so retries cannot duplicate emails.
