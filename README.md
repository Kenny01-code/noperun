# Nope Run

A static endless trap-runner game with a landing page, five themed worlds, a local player identity, friends multiplayer, and optional Supabase accounts and leaderboard.

## Files

- `index.html` - landing page, account controls, and leaderboard.
- `play.html` - the game and friends multiplayer interface.
- `config.js` - Supabase browser configuration. It is intentionally blank until a Supabase project is configured.
- `SETUP.txt` - deployment and Supabase setup instructions.

## Deploy

Deploy the project root as a static site on Vercel. No build command or install step is required. The entry point is `index.html`.

## Supabase

Follow `SETUP.txt` to create the `scores` table, enable the listed row-level security policies, configure the public publishable key in `config.js`, and add the deployed Vercel URL to Supabase Authentication URL settings.

Never put a Supabase `service_role` or secret key in browser code.
