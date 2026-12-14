# aduckgod.com

My link page and portfolio. Plain HTML, CSS and JS with no build step, hosted on Cloudflare Workers Static Assets (`aduckgod-com`).

```
index.html       home: music choice, profile, social links, Discord presence, projects and commissions
portfolio.html   projects, bot demo, pricing, contact
404.html         page not found
style.css        responsive styles for every page
script.js        real-time Lanyard Discord presence, random 5-track background music dock, command menu, bot demo, prompt typer, lightbox
worker.js        serves 404.html for unmatched routes on Cloudflare Workers Static Assets
assets/          duck.svg, icons.svg (every icon), avatar.png, bot-avatar.jpg (demo bot),
                 noise.png (grain texture), og.png (link preview, 1200×630), screenshots, optional music/*.webm
```

Run it locally with `python -m http.server 8000` and open http://localhost:8000.

## Editing

- Settings are in `CONFIG` at the top of `script.js`: Discord username, Discord user ID, Discord profile URL, Discord server invite, and the 5-track `tracks` list. The invite and profile URL are also plain links in the HTML, so search for the invite code / user ID and change them there too: my server (`discordInvite`) and the Discord share-profile link (`https://discord.com/users/1131237914957840525`) are in `index.html` and `portfolio.html`.
- Prices: the amounts in the pricing section of `portfolio.html`, plus the custom bot link in `index.html`.
- Mods: the aDuckCounter and LumenForge rows in `portfolio.html` have `data-soon`, which shows that text as a toast instead of opening a link. When one goes public, put the real link in `href` and delete `data-soon`.
- Bot demo: the Discord window on the portfolio page is built in HTML (`#chat` in `portfolio.html`, `.dc` styles in `style.css`). Edit its text there, and the replies and timings in the Discord demo section of `script.js`, so they match what the bot actually says. The bot's profile picture is `assets/bot-avatar.jpg`.
- AI prompt examples: `data-prompts` in `portfolio.html`.
- Command menu (press `/` or Ctrl+K): the `COMMANDS` list in `script.js`. Press `M` anytime to mute/unmute background music.
- Icons: `assets/icons.svg`. Use one with `<svg class="i"><use href="assets/icons.svg?v=4#i-github"/></svg>`.
- Caching: after changing `style.css` or `script.js`, bump the `?v=` number where it's linked in the `<head>` of all three pages. After changing `icons.svg`, bump its `?v=` everywhere it's used (every `<use href>` and `ICONS` in `script.js`), and keep it the same number everywhere.

## Rain background

[Window on a Rainy Day](https://mixkit.co/free-stock-video/window-on-a-rainy-day-2846/) from Mixkit (Free License) is served as a silent 720p H.264 loop with a WebP poster in `assets/rain/`. The video persists across page changes. Reduced motion starts on the poster, and the rain button remembers the visitor’s choice for the session.

## Background music

Every fresh visit rolls one of the 5 tracks randomly (4 from **Losers Club** + *why did the chicken cross the road?* by **CG5**) with a floating reflective music dock (play/pause, skip/previous, shuffle, mute, volume slider, scrubber, tracklist drawer, and minimize orb).

The player uses local WebM (Opus) tracks with Spotify previews as a fallback. Keep the file paths in sync with `CONFIG.tracks` in `script.js`.

- `assets/music/losers-wish.webm`
- `assets/music/losers-love.webm`
- `assets/music/losers-loss.webm`
- `assets/music/winners-return.webm`
- `assets/music/why-did-the-chicken-cross-the-road.webm`

## Live Discord Profile & Activity

The home page displays a Discord profile and activity strip powered by [Lanyard](https://github.com/Phineas/lanyard) over real-time WebSocket (with REST polling fallback), pulling your live Discord avatar, avatar decoration, guild tag, online status, platforms, and active game/Spotify rich presence. Clicking the profile opens `https://discord.com/users/1131237914957840525`, and the clipboard button next to `@a_duckgod` copies your username. It only works while you're in the Lanyard Discord server (`discord.gg/UrXF2cfJ7F`). Your user ID is `discordId` in `script.js`. Set it to `''` to turn the status off.

## Hosting & Deploy (Cloudflare)

Hosted on **Cloudflare Workers Static Assets** as the `aduckgod-com` Worker with custom domains `aduckgod.com` and `www.aduckgod.com`.

- Static files (`index.html`, `portfolio.html`, `404.html`, `style.css`, `script.js`, and `assets/`) are served directly from Cloudflare's edge; `worker.js` serves `404.html` with HTTP `404` for unmatched paths.
- To enable automatic deploys on every `git push` to `main`, connect this repository in the Cloudflare dashboard under **Workers & Pages → `aduckgod-com` → Settings → Build**.
