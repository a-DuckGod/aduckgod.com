const CONFIG = {
  discordUser: 'a_duckgod',
  // Discord user ID for live profile & activity (via Lanyard). Set to '' to turn it off.
  discordId: '1131237914957840525',
  discordProfileUrl: 'https://discord.com/users/1131237914957840525',
  // Show raw Discord custom status text when idle/not in a game or Spotify.
  showCustomStatus: false,
  discordInvite: 'https://discord.gg/JS3cuBQaef',
  // Full-length local .webm tracks in assets/music/ (automatically falls back to previewSrc if missing or unsupported).
  useLocalAudio: true,
  // Background soundtrack (5 tracks: Losers Club + CG5).
  tracks: [
    {
      title: 'Losers Wish',
      artist: 'Losers Club',
      localSrc: '/assets/music/losers-wish.webm',
      previewSrc: 'https://p.scdn.co/mp3-preview/25492d320c0daedf313fc773b5166d9b1051802b',
      art: 'https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02dfb81a27694effe6ffcbea01',
      spotifyUrl: 'https://open.spotify.com/track/0uaoEpUuC6n9q8LWTf2cAa',
    },
    {
      title: 'Losers Love',
      artist: 'Losers Club',
      localSrc: '/assets/music/losers-love.webm',
      previewSrc: 'https://p.scdn.co/mp3-preview/6dc80debee3b6a2f8d99d576330fbf49cd8aad49',
      art: 'https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e02dfb81a27694effe6ffcbea01',
      spotifyUrl: 'https://open.spotify.com/track/0rO11G9hWKlKfKxMFdYqzm',
    },
    {
      title: 'Losers Loss',
      artist: 'Losers Club',
      localSrc: '/assets/music/losers-loss.webm',
      previewSrc: 'https://p.scdn.co/mp3-preview/6a1e235e6d42f791c8d9006d56eb3c833794b0e3',
      art: 'https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02dfb81a27694effe6ffcbea01',
      spotifyUrl: 'https://open.spotify.com/track/15OIaGSVwvVDuGE9MgPQ2E',
    },
    {
      title: 'Winners Return',
      artist: 'Losers Club',
      localSrc: '/assets/music/winners-return.webm',
      previewSrc: 'https://p.scdn.co/mp3-preview/bdeac3e2149de8db3cf6ec736bbaa96ff5eb2e3f',
      art: 'https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e02dfb81a27694effe6ffcbea01',
      spotifyUrl: 'https://open.spotify.com/track/7bGyhf4e5kV3HRILSm6RWC',
    },
    {
      title: 'why did the chicken cross the road?',
      artist: 'CG5',
      localSrc: '/assets/music/why-did-the-chicken-cross-the-road.webm',
      previewSrc: 'https://p.scdn.co/mp3-preview/f81e7dcd0bef1a29f2f02bff9f83ccaaa796bf72',
      art: 'https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02628b768a3619a7457ba7764c',
      spotifyUrl: 'https://open.spotify.com/track/41Vr0Zt9gk1mtBu97RJyI7',
    },
  ],
};

const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ICONS = '/assets/icons.svg?v=5';

// Pause non-essential CSS animations whenever tab is hidden to keep audio/tab-switches silky smooth
const syncHiddenClass = () => {
  if (document.hidden) {
    document.documentElement.classList.add('page-hidden');
  } else {
    requestAnimationFrame(() => document.documentElement.classList.remove('page-hidden'));
  }
};
document.addEventListener('visibilitychange', syncHiddenClass);
addEventListener('pageshow', () => document.documentElement.classList.remove('page-hidden'));

// Navigating from Portfolio / 404 back to Home shouldn't re-trigger the music choice
if (!$('#enter-gate')) {
  try { sessionStorage.setItem('adg_entered', '1'); } catch {}
}

let spaNavigate = (path) => { location.href = path; };
const go = (path) => spaNavigate(path);
const openTab = (url) => window.open(url, '_blank', 'noopener,noreferrer');

const fmtSec = (sec) => {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const s = Math.floor(sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

// Toast + copy
const toastEl = $('.toast');
let toastTimer;
function toast(text) {
  if (!toastEl) return;
  toastEl.textContent = text;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
}

async function copyText(text, successMsg, fallbackMsg) {
  try {
    await navigator.clipboard.writeText(text);
    toast(successMsg);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
    document.body.append(ta);
    ta.select();
    const ok = document.execCommand?.('copy');
    ta.remove();
    toast(ok ? successMsg : fallbackMsg);
    return !!ok;
  }
}

const copyDiscord = async (btn) => {
  const ok = await copyText(CONFIG.discordUser, 'Discord username copied', `My Discord username is ${CONFIG.discordUser}`);
  if (ok && btn) {
    btn.classList.add('is-copied');
    clearTimeout(btn._copyTimer);
    btn._copyTimer = setTimeout(() => btn.classList.remove('is-copied'), 1600);
  }
};

// Persistent delegated handlers (survive SPA page swaps automatically)
document.addEventListener('click', (e) => {
  const copyBtn = e.target.closest?.('[data-copy-discord]');
  if (copyBtn) {
    e.preventDefault();
    e.stopPropagation();
    copyDiscord(copyBtn);
    return;
  }
  const soonLink = e.target.closest?.('a[data-soon]');
  if (soonLink) {
    e.preventDefault();
    toast(soonLink.dataset.soon || 'Link coming soon');
  }
});

// Keep one decorative video across soft navigation. The still image works without JS.
(() => {
  const video = $('#rain-video');
  const toggle = $('#rain-control');
  if (!video || !toggle) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let allowed;
  let blocked = null;
  let suspended = false;
  let pending = false;
  let requestId = 0;
  try {
    const saved = sessionStorage.getItem('adg_rain');
    if (saved !== null) allowed = saved === 'on';
  } catch {}

  const visible = () => !suspended && !document.hidden && document.visibilityState === 'visible';
  const enabled = () => !blocked && (allowed ?? !motion.matches);
  const render = () => {
    toggle.hidden = false;
    toggle.querySelector('use').setAttribute('href', '/assets/icons.svg?v=4#i-' + (enabled() ? 'pause' : 'play-fill'));
    const label = enabled() ? 'Pause rain' : 'Play rain';
    toggle.querySelector('span').textContent = label;
    toggle.title = label;
  };
  const stop = () => {
    ++requestId;
    pending = false;
    video.autoplay = false;
    video.pause();
    video.classList.remove('is-moving');
  };
  const fallback = (reason) => {
    // A browser veto is not a saved preference. Keep the poster and Play button.
    blocked = reason;
    stop();
    render();
  };
  const sync = async () => {
    render();
    if (!enabled() || !visible()) {
      stop();
      return;
    }
    if (pending || !video.paused) return;
    const id = ++requestId;
    pending = true;
    // WebKit checks on-screen visibility for native autoplay. Show the same
    // poster while loading, and only attach the source after the checks above.
    video.muted = true;
    video.classList.add('is-moving');
    video.autoplay = true;
    if (!video.hasAttribute('src')) video.src = video.dataset.src;
    else if (video.error) video.load();
    try {
      await video.play();
    } catch (err) {
      if (id === requestId && video.paused) fallback(err?.name || 'error');
    } finally {
      if (id === requestId) pending = false;
    }
  };

  video.addEventListener('playing', () => {
    if (!enabled() || !visible()) stop();
  });
  video.addEventListener('pause', () => {
    if (video.paused && !pending && enabled() && visible()) fallback('paused');
  });
  video.addEventListener('error', () => {
    if (video.error) fallback('error');
  });
  toggle.addEventListener('click', () => {
    allowed = !enabled();
    blocked = null;
    try { sessionStorage.setItem('adg_rain', allowed ? 'on' : 'off'); } catch {}
    sync();
  });
  motion.addEventListener('change', () => {
    if (motion.matches && allowed === true) {
      allowed = undefined;
      try { sessionStorage.removeItem('adg_rain'); } catch {}
    }
    sync();
  });
  document.addEventListener('visibilitychange', sync);
  addEventListener('pagehide', () => { suspended = true; sync(); });
  addEventListener('pageshow', () => { suspended = false; sync(); });
  // A gate tap can authorize a denied initial autoplay, never override Pause.
  document.addEventListener('adg:entered', () => {
    if (blocked !== 'NotAllowedError' || !visible() || motion.matches ||
        allowed === false || navigator.userActivation?.isActive === false) return;
    blocked = null;
    sync();
  }, { once: true });
  sync();
})();

// Page-scoped mounts (re-initialized cleanly on every SPA page swap)
function mountReflection(signal) {
  const stage = $('.profile-stage');
  const sheet = $('.profile-sheet', stage || document);
  if (!stage || !sheet) return;
  const enabled = matchMedia('(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)');
  let frame = 0;
  let x, y;

  const clear = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    sheet.classList.remove('reflecting');
    for (const key of ['--reflection', '--pitch', '--yaw']) sheet.style.removeProperty(key);
  };
  const draw = () => {
    frame = 0;
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const mx = Math.max(0, Math.min(1, (x - rect.left) / rect.width));
    const my = Math.max(0, Math.min(1, (y - rect.top) / rect.height));
    sheet.style.setProperty('--reflection', (mx * 100) + '% ' + (my * 100) + '%');
    sheet.style.setProperty('--pitch', (2.4 * (.5 - my)).toFixed(2) + 'deg');
    sheet.style.setProperty('--yaw', (3.6 * (mx - .5)).toFixed(2) + 'deg');
    sheet.classList.add('reflecting');
  };

  stage.addEventListener('pointermove', (event) => {
    if (!enabled.matches || event.pointerType !== 'mouse') return;
    x = event.clientX;
    y = event.clientY;
    if (!frame) frame = requestAnimationFrame(draw);
  }, { signal });
  stage.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'mouse') clear();
  }, { signal });
  stage.addEventListener('pointerleave', clear, { signal });
  stage.addEventListener('pointercancel', clear, { signal });
  document.addEventListener('keydown', clear, { signal });
  window.addEventListener('blur', clear, { signal });
  enabled.addEventListener('change', clear, { signal });
  signal.addEventListener('abort', clear, { once: true });
}

function mountDuckAvatar(signal) {
  const duckAvatarBtn = $('#duck-avatar-btn');
  if (!duckAvatarBtn) return;
  const QUACKS = [
    'quack.',
    'bucket secured.',
    'written in python at 3am',
    'duck approved.',
    '7+ reactions needed',
    'press / for commands',
  ];
  let quackIdx = 0;
  duckAvatarBtn.addEventListener('click', () => {
    toast(QUACKS[quackIdx % QUACKS.length]);
    quackIdx++;
  }, { signal });
}

function mountReveals(cleanups) {
  const reveals = $$('.reveal');
  if (!reveals.length) return;
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px -10px 0px', threshold: 0.01 });
    reveals.forEach((el) => io.observe(el));
    cleanups.push(() => io.disconnect());
  } else {
    reveals.forEach((el) => el.classList.add('in'));
  }
}

// Standalone Discord Profile & Live Rich Activity (Lanyard WebSocket + REST fallback + instant cached hydration)
let cachedPresence = null;
function mountDiscordPresence(signal, cleanups) {
  const discordCard = $('#discord-card');
  if (!discordCard || !CONFIG.discordId) return;

  const STATUS = {
    online: ['Online', '--ok'],
    idle: ['Idle', '--idle'],
    dnd: ['Do Not Disturb', '--dnd'],
    offline: ['Offline', '--off'],
  };
  const VERBS = { 0: 'Playing', 1: 'Streaming', 2: 'Listening to', 3: 'Watching', 5: 'Competing in' };
  const ICONS_BY_TYPE = { 0: 'gamepad', 1: 'broadcast', 2: 'music', 3: 'eye', 5: 'gamepad' };

  const dcProfileLink = $('#dc-profile-link');
  const dcProfAv = $('#dc-prof-av');
  const dcAvatar = $('#dc-avatar');
  const dcDeco = $('#dc-deco');
  const dcStatusBadge = $('#dc-status-badge');
  const dcDisplay = $('#dc-display');
  const dcGuildTag = $('#dc-guild-tag');
  const dcGuildBadge = $('#dc-guild-badge');
  const dcGuildText = $('#dc-guild-text');
  const dcDevices = $('#dc-devices');
  const dcHandle = $('#dc-handle');
  const presenceTitle = $('#presence-title');
  const presenceSep = $('#presence-sep');
  const actZone = $('#presence-act-zone');
  const live = $('#presence-live');
  const actBox = $('#presence-activity');
  const actImg = $('#act-img');
  const actIc = $('#act-ic');
  const actSmall = $('#act-small');
  const actKicker = $('#act-kicker');
  const actTime = $('#act-time');
  const actName = $('#act-name');
  const actMeta = $('#act-meta');
  const actBar = $('#act-bar');
  const actBarFill = $('#act-bar-fill');

  if (dcProfileLink) dcProfileLink.href = CONFIG.discordProfileUrl || `https://discord.com/users/${CONFIG.discordId}`;
  if (dcAvatar) {
    dcAvatar.addEventListener('error', () => {
      if (!dcAvatar.src.endsWith('/assets/avatar.png') && dcAvatar.getAttribute('src') !== 'assets/avatar.png') {
        dcAvatar.src = 'assets/avatar.png';
      }
    }, { signal });
  }

  let activeTimestamps = null;
  let isSpotify = false;
  let lastSpotifyTrackId = '';
  let lastTimeStr = '';
  let wsConnected = false;
  let hasPresence = false;
  let tickTimer = 0;

  const fmtTime = (ms) => {
    const s = Math.max(0, Math.floor(ms / 1000));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    const pad = (n) => String(n).padStart(2, '0');
    return h ? `${h}:${pad(m)}:${pad(sec)}` : `${m}:${pad(sec)}`;
  };

  const resolveAsset = (appId, img) => {
    if (!img) return '';
    if (img.startsWith('mp:external/')) return `https://media.discordapp.net/external/${img.slice(12)}`;
    if (img.startsWith('mp:')) return `https://media.discordapp.net/${img.slice(3)}`;
    if (img.startsWith('spotify:')) return `https://i.scdn.co/image/${img.slice(8)}`;
    return appId ? `https://cdn.discordapp.com/app-assets/${appId}/${img}.png` : '';
  };

  const setArt = (src, iconId, smallSrc = '', largeText = '', smallText = '') => {
    const useEl = $('use', actIc);
    if (useEl) useEl.setAttribute('href', `${ICONS}#i-${iconId}`);
    if (src) {
      actImg.onerror = () => {
        actImg.hidden = true;
        actIc.toggleAttribute('hidden', false);
      };
      actImg.src = src;
      actImg.title = largeText || '';
      actImg.hidden = false;
      actIc.toggleAttribute('hidden', true);
    } else {
      actImg.hidden = true;
      actImg.title = '';
      actIc.toggleAttribute('hidden', false);
    }
    if (smallSrc) {
      actSmall.onerror = () => { actSmall.hidden = true; };
      actSmall.src = smallSrc;
      actSmall.title = smallText || '';
      actSmall.hidden = false;
    } else {
      actSmall.hidden = true;
      actSmall.title = '';
    }
  };

  const tickTime = (snap = false) => {
    if (signal.aborted || !activeTimestamps?.start || document.hidden) return;
    const now = Date.now();
    if (isSpotify && activeTimestamps.end) {
      const total = Math.max(1000, activeTimestamps.end - activeTimestamps.start);
      const elapsed = Math.min(total, Math.max(0, now - activeTimestamps.start));
      const nextStr = `${fmtTime(elapsed)} / ${fmtTime(total)}`;
      if (nextStr !== lastTimeStr) {
        lastTimeStr = nextStr;
        actTime.textContent = nextStr;
      }
      actTime.hidden = false;
      actBar.hidden = false;
      const pct = `${((elapsed / total) * 100).toFixed(1)}%`;
      if (snap) {
        actBarFill.classList.add('is-snap');
        actBarFill.style.width = pct;
        void actBarFill.offsetWidth;
        actBarFill.classList.remove('is-snap');
      } else {
        actBarFill.style.width = pct;
      }
    } else {
      const elapsed = Math.max(0, now - activeTimestamps.start);
      const nextStr = `${fmtTime(elapsed)} elapsed`;
      if (nextStr !== lastTimeStr) {
        lastTimeStr = nextStr;
        actTime.textContent = nextStr;
      }
      actTime.hidden = false;
      actBar.hidden = true;
    }
  };

  const syncTickTimer = () => {
    clearInterval(tickTimer);
    tickTimer = 0;
    if (!signal.aborted && activeTimestamps?.start && !document.hidden) {
      tickTimer = setInterval(() => tickTime(false), 1000);
    }
  };

  const renderPresence = (data) => {
    if (!data || signal.aborted) return;
    cachedPresence = data;
    const statusKey = STATUS[data.discord_status] ? data.discord_status : 'offline';
    const [label, color] = STATUS[statusKey];
    document.documentElement.style.setProperty('--presence', `var(${color})`);
    if (presenceTitle) presenceTitle.textContent = label;
    if (dcStatusBadge) dcStatusBadge.dataset.status = statusKey;

    const user = data.discord_user;
    if (user) {
      if (dcDisplay) dcDisplay.textContent = user.global_name || user.display_name || user.username || 'aDuckGod';
      if (dcHandle && user.username) dcHandle.textContent = `@${user.username}`;
      if (dcAvatar && user.avatar) {
        const ext = user.avatar.startsWith('a_') ? 'gif' : 'png';
        const url = `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${ext}?size=128`;
        if (dcAvatar.dataset.loaded !== url) {
          dcAvatar.dataset.loaded = url;
          dcAvatar.src = url;
        }
      }
      const decoAsset = user.avatar_decoration_data?.asset;
      if (dcDeco) {
        if (decoAsset) {
          const decoUrl = `https://cdn.discordapp.com/avatar-decoration-presets/${decoAsset}.png?size=160&passthrough=true`;
          if (dcDeco.dataset.loaded !== decoUrl) {
            dcDeco.dataset.loaded = decoUrl;
            dcDeco.onload = () => {
              dcDeco.hidden = false;
              dcProfAv?.classList.add('has-deco');
            };
            dcDeco.onerror = () => {
              dcDeco.hidden = true;
              dcProfAv?.classList.remove('has-deco');
            };
            dcDeco.src = decoUrl;
          } else if (dcDeco.complete && dcDeco.naturalWidth > 0) {
            dcDeco.hidden = false;
            dcProfAv?.classList.add('has-deco');
          }
        } else {
          dcDeco.hidden = true;
          dcProfAv?.classList.remove('has-deco');
        }
      }
      const guild = user.primary_guild;
      if (dcGuildTag && dcGuildText) {
        if (guild?.identity_enabled && guild.tag) {
          dcGuildText.textContent = guild.tag;
          if (dcGuildBadge && guild.badge && guild.identity_guild_id) {
            const badgeUrl = `https://cdn.discordapp.com/clan-badges/${guild.identity_guild_id}/${guild.badge}.png?size=32`;
            if (dcGuildBadge.dataset.loaded !== badgeUrl) {
              dcGuildBadge.dataset.loaded = badgeUrl;
              dcGuildBadge.onerror = () => { dcGuildBadge.hidden = true; };
              dcGuildBadge.src = badgeUrl;
            }
            dcGuildBadge.hidden = false;
          } else if (dcGuildBadge) {
            dcGuildBadge.hidden = true;
          }
          dcGuildTag.hidden = false;
        } else {
          dcGuildTag.hidden = true;
        }
      }
    }

    if (dcDevices) {
      const SVG_NS = 'http://www.w3.org/2000/svg';
      const makeDeviceIcon = (title, iconId) => {
        const span = document.createElement('span');
        span.title = title;
        const svg = document.createElementNS(SVG_NS, 'svg');
        svg.setAttribute('aria-hidden', 'true');
        const use = document.createElementNS(SVG_NS, 'use');
        use.setAttribute('href', `${ICONS}#${iconId}`);
        svg.append(use);
        span.append(svg);
        return span;
      };
      const nodes = [];
      if (data.active_on_discord_desktop) nodes.push(makeDeviceIcon('Active on Desktop', 'i-desktop'));
      if (data.active_on_discord_mobile) nodes.push(makeDeviceIcon('Active on Mobile', 'i-mobile'));
      if (data.active_on_discord_web) nodes.push(makeDeviceIcon('Active on Web', 'i-globe'));
      dcDevices.replaceChildren(...nodes);
    }

    const activities = data.activities || [];
    const game = activities.find((a) => a.type !== 4 && a.type !== 6 && a.id !== 'spotify:1');
    const device = data.active_on_discord_desktop ? 'Desktop' : data.active_on_discord_mobile ? 'Mobile' : data.active_on_discord_web ? 'Web' : '';

    if (data.listening_to_spotify && data.spotify) {
      const sp = data.spotify;
      const trackChanged = sp.track_id !== lastSpotifyTrackId;
      lastSpotifyTrackId = sp.track_id || '';
      isSpotify = true;
      activeTimestamps = sp.timestamps || null;
      discordCard.dataset.activity = 'spotify';
      actBox.classList.add('is-spotify');
      if (live) live.hidden = false;
      setArt(sp.album_art_url, 'spotify', '', sp.album || sp.song);
      actKicker.textContent = 'Listening to Spotify';
      if (sp.track_id) {
        const a = document.createElement('a');
        a.href = `https://open.spotify.com/track/${sp.track_id}`;
        a.target = '_blank';
        a.rel = 'noopener';
        a.textContent = sp.song;
        actName.replaceChildren(a);
      } else {
        actName.textContent = sp.song;
      }
      actMeta.textContent = `by ${sp.artist}`;
      actMeta.hidden = false;
      actTime.hidden = !activeTimestamps?.start;
      actBar.hidden = !(activeTimestamps?.start && activeTimestamps?.end);
      tickTime(trackChanged);
      if (presenceSep) presenceSep.hidden = false;
      if (actZone) actZone.hidden = false;
      actBox.hidden = false;
    } else if (game) {
      lastSpotifyTrackId = '';
      isSpotify = false;
      activeTimestamps = game.timestamps || null;
      discordCard.dataset.activity = 'game';
      actBox.classList.remove('is-spotify');
      if (live) live.hidden = false;
      const largeSrc = resolveAsset(game.application_id, game.assets?.large_image);
      const smallSrc = resolveAsset(game.application_id, game.assets?.small_image);
      setArt(largeSrc, ICONS_BY_TYPE[game.type] || 'gamepad', smallSrc, game.assets?.large_text, game.assets?.small_text);
      actKicker.textContent = VERBS[game.type] || 'Playing';
      actName.textContent = game.name;
      const metaParts = [game.details, game.state].filter(Boolean);
      const metaLine = metaParts.join(' · ') || (device ? `Active on ${device}` : '');
      actMeta.textContent = metaLine;
      actMeta.hidden = !metaLine;
      actBar.hidden = true;
      actTime.hidden = !activeTimestamps?.start;
      tickTime();
      if (presenceSep) presenceSep.hidden = false;
      if (actZone) actZone.hidden = false;
      actBox.hidden = false;
    } else {
      lastSpotifyTrackId = '';
      lastTimeStr = '';
      isSpotify = false;
      activeTimestamps = null;
      discordCard.dataset.activity = 'idle';
      if (live) live.hidden = true;
      actBox.hidden = true;
      if (presenceSep) presenceSep.hidden = true;
      if (actZone) actZone.hidden = true;
    }
    hasPresence = true;
    syncTickTimer();
  };

  const showOfflineFallback = () => {
    if (hasPresence || signal.aborted) return;
    if (presenceTitle) presenceTitle.textContent = 'Offline';
    if (dcStatusBadge) dcStatusBadge.dataset.status = 'offline';
    document.documentElement.style.setProperty('--presence', 'var(--off)');
  };

  const fetchPresence = async () => {
    if (document.hidden || signal.aborted) return;
    try {
      const res = await fetch(`https://api.lanyard.rest/v1/users/${CONFIG.discordId}`, { signal });
      if (!res.ok) {
        if (!wsConnected) showOfflineFallback();
        return;
      }
      const { success, data } = await res.json();
      if (signal.aborted) return;
      if (success) renderPresence(data);
      else if (!wsConnected) showOfflineFallback();
    } catch {
      if (!wsConnected && !signal.aborted) showOfflineFallback();
    }
  };

  let ws = null;
  let hbTimer = 0;
  let reconnectTimer = 0;
  let closingForUnload = false;

  const disconnectWS = () => {
    closingForUnload = true;
    wsConnected = false;
    clearInterval(hbTimer);
    clearTimeout(reconnectTimer);
    hbTimer = 0;
    reconnectTimer = 0;
    if (ws) {
      try { ws.close(); } catch {}
      ws = null;
    }
  };

  const connectWS = () => {
    if (signal.aborted || typeof WebSocket === 'undefined' || document.hidden) return;
    if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) return;
    closingForUnload = false;
    try {
      ws = new WebSocket('wss://api.lanyard.rest/socket');
      ws.addEventListener('message', (ev) => {
        if (signal.aborted) return;
        let msg;
        try { msg = JSON.parse(ev.data); } catch { return; }
        if (msg.op === 1 && msg.d?.heartbeat_interval) {
          wsConnected = true;
          clearInterval(hbTimer);
          hbTimer = setInterval(() => {
            if (ws?.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ op: 3 }));
          }, msg.d.heartbeat_interval);
          ws.send(JSON.stringify({ op: 2, d: { subscribe_to_id: CONFIG.discordId } }));
        } else if (msg.op === 0 && (msg.t === 'INIT_STATE' || msg.t === 'PRESENCE_UPDATE')) {
          renderPresence(msg.d);
        }
      });
      ws.addEventListener('close', () => {
        wsConnected = false;
        ws = null;
        clearInterval(hbTimer);
        hbTimer = 0;
        if (!closingForUnload && !signal.aborted && !document.hidden) {
          clearTimeout(reconnectTimer);
          reconnectTimer = setTimeout(connectWS, 15000);
        }
      });
      ws.addEventListener('error', () => {
        wsConnected = false;
      });
    } catch {
      wsConnected = false;
    }
  };

  // Instant 0ms hydration when returning to Home from Portfolio
  if (cachedPresence) renderPresence(cachedPresence);
  fetchPresence();
  connectWS();
  const offlineFallbackTimer = setTimeout(showOfflineFallback, 6000);
  const pollTimer = setInterval(() => { if (!wsConnected && !document.hidden) fetchPresence(); }, 30000);
  let visTimer = 0;

  document.addEventListener('visibilitychange', () => {
    syncTickTimer();
    if (!document.hidden) {
      tickTime(false);
      if (!wsConnected) {
        clearTimeout(visTimer);
        visTimer = setTimeout(() => {
          if (!signal.aborted && !document.hidden && !wsConnected) {
            fetchPresence();
            connectWS();
          }
        }, 250);
      }
    }
  }, { signal });
  addEventListener('pagehide', () => {
    clearInterval(tickTimer);
    tickTimer = 0;
    disconnectWS();
  }, { signal });
  addEventListener('pageshow', (e) => {
    if (e.persisted && !signal.aborted) {
      fetchPresence();
      connectWS();
      syncTickTimer();
    }
  }, { signal });

  cleanups.push(() => {
    clearInterval(tickTimer);
    clearInterval(pollTimer);
    clearTimeout(offlineFallbackTimer);
    clearTimeout(visTimer);
    disconnectWS();
  });
}

// Background Music Engine + Reflective Floating Dock + Mirror Pond Enter Portal
const music = (() => {
  const tracks = CONFIG.tracks || [];
  if (!tracks.length) return null;

  const STORAGE_VOL = 'adg_music_vol';
  const STORAGE_MUTE = 'adg_music_mute';
  const STORAGE_LAST = 'adg_last_track';
  const STORAGE_MIN = 'adg_music_min';
  const SESS_STATE = 'adg_music_sess';

  const navEntry = performance.getEntriesByType?.('navigation')?.[0];
  const isReload = navEntry?.type === 'reload';
  const gateEl = $('#enter-gate');
  const hasGate = !!gateEl && document.documentElement.classList.contains('gate-pending');

  const pickRandomIndex = (exclude = -1) => {
    if (tracks.length <= 1) return 0;
    let idx;
    do { idx = Math.floor(Math.random() * tracks.length); } while (idx === exclude);
    return idx;
  };

  let savedSession = null;
  if (!isReload && !hasGate) {
    try { savedSession = JSON.parse(sessionStorage.getItem(SESS_STATE) || 'null'); } catch {}
  }

  const readSetting = (key) => {
    try { return localStorage.getItem(key); } catch { return null; }
  };
  const lastPlayed = Number(readSetting(STORAGE_LAST) ?? -1);
  let currentIndex = Number.isInteger(savedSession?.idx) && tracks[savedSession.idx]
    ? savedSession.idx
    : pickRandomIndex(lastPlayed);

  const savedVolume = Number.parseFloat(readSetting(STORAGE_VOL));
  let volume = Number.isFinite(savedVolume) ? Math.max(0, Math.min(1, savedVolume)) : 0.38;
  let muted = readSetting(STORAGE_MUTE) === '1';
  let minimized = readSetting(STORAGE_MIN) !== '0';
  let shuffle = true;
  let playing = false; // 'playing', not just a play request or a resolved promise
  let wantPlay = false;
  let pageAway = false;
  let onReturn = null;
  const foreground = () => !pageAway && !document.hidden && document.visibilityState === 'visible';
  let queueOpen = false;
  let history = [currentIndex];
  const playedBag = new Set([currentIndex]);
  const failedLocal = new Set();

  const audio = new Audio();
  audio.preload = 'auto';
  audio.crossOrigin = 'anonymous';
  audio.volume = muted ? 0 : volume;
  audio.muted = true; // Only an active request should ever be audible.

  const canPlayWebm = Boolean(
    audio.canPlayType?.('audio/webm; codecs="opus"') || audio.canPlayType?.('audio/webm')
  );

  // The analyser is passive. Suspending it does not stop the native audio element.
  let audioCtx = null;
  let streamSrc = null;
  let analyser = null;
  let freqData = null;
  let eqRaf = 0;
  let lastEqTime = 0;
  let useCors = true;
  let playOpId = 0;
  let startTimer = 0;
  let metaAbort = null;

  // Build floating reflective music dock without innerHTML
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs, ...children) => {
    const node = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (k === 'class') node.className = v;
        else if (k === 'text') node.textContent = v;
        else node.setAttribute(k, v);
      }
    }
    for (const child of children) {
      if (child != null) node.append(child);
    }
    return node;
  };
  const iconSvg = (id) => {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', 'i');
    const use = document.createElementNS(SVG_NS, 'use');
    use.setAttribute('href', `${ICONS}#${id}`);
    svg.append(use);
    return svg;
  };

  const dock = el(
    'aside',
    { class: 'music-dock' + (minimized ? ' is-min' : ''), 'aria-label': 'Background music player' },
    el(
      'div',
      { class: 'music-queue', id: 'm-queue-panel', 'aria-hidden': 'true' },
      el(
        'div',
        { class: 'music-queue-head' },
        el('span', { text: `Soundtrack (${tracks.length})` }),
        el('span', { text: 'Random on entry' }),
      ),
      el('div', { class: 'music-queue-list', id: 'm-queue-list' }),
    ),
    el(
      'div',
      { class: 'music-top' },
      el(
        'button',
        { class: 'music-art-btn', id: 'm-art-btn', type: 'button', 'aria-label': 'Play or pause music' },
        iconSvg('i-music'),
        el('img', { id: 'm-art', alt: '', width: '44', height: '44' }),
        el('span', { class: 'music-eq', id: 'm-eq', 'aria-hidden': 'true' }, el('i'), el('i'), el('i'), el('i')),
      ),
      el(
        'div',
        { class: 'music-meta' },
        el('div', { class: 'music-title-clip', id: 'm-title-clip' }, el('p', { class: 'music-title', id: 'm-title' })),
        el('p', { class: 'music-artist', id: 'm-artist' }),
      ),
      el(
        'div',
        { class: 'music-head-btns' },
        el(
          'a',
          {
            class: 'm-btn is-spotify',
            id: 'm-spotify',
            target: '_blank',
            rel: 'noopener',
            'aria-label': 'Open current track on Spotify (opens in a new tab)',
            title: 'Open on Spotify',
          },
          iconSvg('i-spotify'),
        ),
        el(
          'button',
          { class: 'm-btn', id: 'm-min', type: 'button', 'aria-label': 'Minimize music player', title: 'Minimize' },
          iconSvg('i-minus'),
        ),
      ),
    ),
    el(
      'div',
      { class: 'music-prog' },
      el('span', { class: 'music-time', id: 'm-cur', text: '0:00' }),
      el(
        'div',
        {
          class: 'music-scrub',
          id: 'm-scrub',
          role: 'slider',
          tabindex: '0',
          'aria-label': 'Seek track',
          'aria-valuemin': '0',
          'aria-valuemax': '100',
          'aria-valuenow': '0',
        },
        el('span', { class: 'music-scrub-track' }, el('span', { class: 'music-scrub-fill', id: 'm-fill' })),
      ),
      el('span', { class: 'music-time', id: 'm-dur', text: '--:--' }),
    ),
    el(
      'div',
      { class: 'music-controls' },
      el(
        'div',
        { class: 'music-transport' },
        el(
          'button',
          {
            class: 'm-btn is-active',
            id: 'm-shuffle',
            type: 'button',
            'aria-pressed': 'true',
            'aria-label': 'Toggle shuffle',
            title: 'Shuffle',
          },
          iconSvg('i-shuffle'),
        ),
        el(
          'button',
          { class: 'm-btn', id: 'm-prev', type: 'button', 'aria-label': 'Previous track', title: 'Previous' },
          iconSvg('i-prev'),
        ),
        el(
          'button',
          { class: 'm-btn is-play', id: 'm-play', type: 'button', 'aria-label': 'Play music', title: 'Play / Pause' },
          iconSvg('i-play-fill'),
        ),
        el(
          'button',
          { class: 'm-btn', id: 'm-next', type: 'button', 'aria-label': 'Skip track', title: 'Skip' },
          iconSvg('i-next'),
        ),
      ),
      el(
        'div',
        { class: 'music-vol' },
        el(
          'button',
          { class: 'm-btn', id: 'm-mute', type: 'button', 'aria-label': 'Mute or unmute', title: 'Mute (M)' },
          iconSvg('i-volume'),
        ),
        el('input', {
          class: 'music-vol-slider',
          id: 'm-vol',
          type: 'range',
          min: '0',
          max: '1',
          step: '0.01',
          value: String(volume),
          'aria-label': 'Music volume',
        }),
        el(
          'button',
          {
            class: 'm-btn',
            id: 'm-queue',
            type: 'button',
            'aria-expanded': 'false',
            'aria-controls': 'm-queue-panel',
            'aria-label': 'Show tracklist',
            title: 'Tracklist',
          },
          iconSvg('i-queue'),
        ),
      ),
    ),
  );
  document.body.append(dock);

  const artEl = $('#m-art', dock);
  const artBtn = $('#m-art-btn', dock);
  const eqBars = $$('#m-eq i', dock);
  const titleClip = $('#m-title-clip', dock);
  const titleEl = $('#m-title', dock);
  const artistEl = $('#m-artist', dock);
  const spotifyEl = $('#m-spotify', dock);
  const minBtn = $('#m-min', dock);
  const curEl = $('#m-cur', dock);
  const durEl = $('#m-dur', dock);
  const scrubEl = $('#m-scrub', dock);
  const fillEl = $('#m-fill', dock);
  const shuffleBtn = $('#m-shuffle', dock);
  const prevBtn = $('#m-prev', dock);
  const playBtn = $('#m-play', dock);
  const nextBtn = $('#m-next', dock);
  const muteBtn = $('#m-mute', dock);
  const volSlider = $('#m-vol', dock);
  const queueBtn = $('#m-queue', dock);
  const queuePanel = $('#m-queue-panel', dock);
  const queueList = $('#m-queue-list', dock);
  queuePanel.inert = true;

  let lastCurText = '0:00';
  let lastDurText = '--:--';
  let lastScrubVal = '0';
  let lastMarqueeKey = '';
  let marqueeRaf = 0;

  const saveSession = () => {
    try {
      sessionStorage.setItem(SESS_STATE, JSON.stringify({
        idx: currentIndex,
        time: audio.currentTime || 0,
      }));
    } catch {}
  };

  const syncTitleMarquee = (force = false) => {
    if (!titleClip || !titleEl) return;
    const width = minimized ? 0 : titleClip.clientWidth;
    const key = `${currentIndex}:${minimized ? 1 : 0}:${width}`;
    if (!force && key === lastMarqueeKey) return;
    lastMarqueeKey = key;
    cancelAnimationFrame(marqueeRaf);
    titleClip.classList.remove('is-overflow');
    titleEl.style.removeProperty('--marquee-dx');
    if (minimized || reduceMotion || width <= 0) return;
    marqueeRaf = requestAnimationFrame(() => {
      const overflow = titleEl.scrollWidth - titleClip.clientWidth;
      if (overflow > 6) {
        titleEl.style.setProperty('--marquee-dx', `${-(overflow + 18)}px`);
        titleClip.classList.add('is-overflow');
      }
    });
  };
  new ResizeObserver(() => syncTitleMarquee(false)).observe(dock);

  const focusQueueTrack = (track) => {
    if (!track) return;
    track.focus({ preventScroll: true });
    const item = track.getBoundingClientRect();
    const list = queueList.getBoundingClientRect();
    if (item.top < list.top) queueList.scrollTop += item.top - list.top;
    else if (item.bottom > list.bottom) queueList.scrollTop += item.bottom - list.bottom;
  };

  const renderQueue = () => {
    const focusedIndex = Array.from(queueList.children).indexOf(document.activeElement);
    queueList.replaceChildren();
    tracks.forEach((t, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'music-q-item' + (i === currentIndex ? ' is-current' : '');
      if (i === currentIndex) btn.setAttribute('aria-current', 'true');
      const artImg = document.createElement('img');
      artImg.onerror = () => artImg.replaceWith(iconSvg('i-music'));
      artImg.src = t.art;
      artImg.alt = '';
      artImg.width = 32;
      artImg.height = 32;
      artImg.loading = 'lazy';

      const txt = document.createElement('span');
      txt.className = 'music-q-txt';
      const titleB = document.createElement('b');
      titleB.textContent = t.title;
      const artistSpan = document.createElement('span');
      artistSpan.textContent = t.artist;
      txt.append(titleB, artistSpan);

      btn.append(artImg, txt);
      if (i === currentIndex) {
        const badge = document.createElement('span');
        badge.className = 'music-q-badge';
        badge.textContent = playing ? 'Playing' : 'Selected';
        btn.append(badge);
      }
      btn.addEventListener('click', (event) => {
        if (event.detail === 0) queueBtn.focus({ preventScroll: true });
        toggleQueue(false);
        loadTrack(i, { autoplay: true });
      });
      queueList.append(btn);
    });
    if (focusedIndex >= 0) focusQueueTrack(queueList.children[focusedIndex]);
  };

  const syncUI = () => {
    const t = tracks[currentIndex];
    if (titleEl.textContent !== t.title) {
      titleEl.textContent = t.title;
      titleEl.title = `${t.title} — ${t.artist}`;
    }
    if (artistEl.textContent !== t.artist) artistEl.textContent = t.artist;
    if (artEl.getAttribute('src') !== t.art) {
      artEl.hidden = false;
      artEl.onerror = () => { artEl.hidden = true; };
      artEl.src = t.art;
      artEl.alt = `${t.title} cover art`;
    }
    if (spotifyEl.href !== t.spotifyUrl) spotifyEl.href = t.spotifyUrl;

    dock.classList.toggle('is-playing', playing);

    const action = playing ? 'Pause music' : wantPlay ? 'Cancel music start' : 'Play music';
    $('use', playBtn).setAttribute('href', `${ICONS}#i-${wantPlay ? 'pause' : 'play-fill'}`);
    playBtn.setAttribute('aria-label', action);
    artBtn.setAttribute('aria-label', minimized ? 'Expand music player' : action);
    artBtn.title = minimized ? `Expand player · ${t.title}` : action;

    const effectiveVol = muted ? 0 : volume;
    const isMutedNow = effectiveVol === 0;
    $('use', muteBtn).setAttribute('href', `${ICONS}#i-${isMutedNow ? 'mute' : 'volume'}`);
    muteBtn.classList.toggle('is-active', isMutedNow);
    volSlider.value = String(effectiveVol);
    volSlider.style.setProperty('--vol', `${Math.round(effectiveVol * 100)}%`);

    shuffleBtn.classList.toggle('is-active', shuffle);
    shuffleBtn.setAttribute('aria-pressed', String(shuffle));

    // Sync gate preview capsule (artist in kicker so long titles never clip artist)
    const gateKicker = $('#gate-track-kicker');
    const gateTitle = $('#gate-track-title');
    const gateArt = $('#gate-track-art');
    const gateIc = $('#gate-track-ic');
    if (gateKicker) gateKicker.textContent = `Queued · ${t.artist}`;
    if (gateTitle) {
      gateTitle.textContent = t.title;
      gateTitle.title = `${t.title} — ${t.artist}`;
    }
    if (gateArt && t.art && gateArt.getAttribute('src') !== t.art) {
      gateArt.onerror = () => {
        gateArt.hidden = true;
        gateIc?.removeAttribute('hidden');
      };
      gateArt.src = t.art;
      gateArt.hidden = false;
      gateIc?.toggleAttribute('hidden', true);
    }

    syncTitleMarquee(false);
    if (queueOpen) renderQueue();
    saveSession();
  };

  const stopEq = (suspendCtx = false) => {
    cancelAnimationFrame(eqRaf);
    eqRaf = 0;
    if (suspendCtx && audioCtx && audioCtx.state === 'running') {
      audioCtx.suspend().catch(() => {});
    }
  };

  const attachAnalyser = () => {
    if (!useCors || reduceMotion || !foreground() || !playing) return;
    if (audioCtx && analyser && streamSrc) {
      dock.classList.add('has-analyser');
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      if (!eqRaf) eqRaf = requestAnimationFrame(pumpEq);
      return;
    }
    const capture = audio.captureStream || audio.mozCaptureStream;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (typeof capture !== 'function' || !Ctx) return;
    try {
      const stream = capture.call(audio);
      if (!stream || !stream.getAudioTracks().length) return;
      if (!audioCtx) {
        audioCtx = new Ctx({ latencyHint: 'playback' });
        analyser = audioCtx.createAnalyser();
        analyser.fftSize = 64;
        analyser.smoothingTimeConstant = 0.8;
        freqData = new Uint8Array(analyser.frequencyBinCount);
      }
      if (!streamSrc) {
        streamSrc = audioCtx.createMediaStreamSource(stream);
        streamSrc.connect(analyser);
        // Intentionally NOT connected to audioCtx.destination — audio plays natively without Web Audio glitches.
      }
      dock.classList.add('has-analyser');
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      if (!eqRaf) eqRaf = requestAnimationFrame(pumpEq);
    } catch {
      analyser = null;
      streamSrc = null;
      dock.classList.remove('has-analyser');
    }
  };

  const pumpEq = (now) => {
    eqRaf = 0;
    if (!playing || !analyser || !freqData || !foreground()) return;
    if (now - lastEqTime >= 32) {
      lastEqTime = now;
      analyser.getByteFrequencyData(freqData);
      const bins = [2, 5, 9, 14];
      const scale = muted ? 0 : Math.min(1, Math.max(0.28, volume * 1.4));
      for (let i = 0; i < eqBars.length; i++) {
        const val = ((freqData[bins[i]] || 0) / 255) * scale;
        eqBars[i].style.transform = `scaleY(${(0.22 + val * 0.88).toFixed(2)})`;
      }
    }
    eqRaf = requestAnimationFrame(pumpEq);
  };

  let fadeRaf = 0;
  const fadeVolumeTo = (target, ms, onDone = null) => {
    cancelAnimationFrame(fadeRaf);
    fadeRaf = 0;
    const opId = playOpId;
    const clampedTarget = Math.min(1, Math.max(0, target));
    if (ms <= 0 || !foreground()) {
      audio.volume = clampedTarget;
      onDone?.();
      return;
    }
    const start = Math.min(1, Math.max(0, audio.volume));
    if (Math.abs(start - clampedTarget) < 0.002) {
      audio.volume = clampedTarget;
      onDone?.();
      return;
    }
    const t0 = performance.now();
    const step = (now) => {
      if (opId !== playOpId || !foreground()) return;
      const p = Math.min(1, Math.max(0, (now - t0) / ms));
      audio.volume = Math.min(1, Math.max(0, start + (clampedTarget - start) * p));
      if (p < 1) {
        fadeRaf = requestAnimationFrame(step);
      } else {
        fadeRaf = 0;
        onDone?.();
      }
    };
    fadeRaf = requestAnimationFrame(step);
  };

  const resetStreamSrc = () => {
    if (streamSrc) {
      try { streamSrc.disconnect(); } catch {}
      streamSrc = null;
    }
  };

  const silence = () => {
    // pause() also aborts a pending play(). Never wait for a frame or a timer
    // here: the browser can freeze this document as soon as it is hidden.
    audio.muted = true;
    audio.pause();
  };

  const cancelPlayback = () => {
    ++playOpId;
    wantPlay = playing = false;
    clearTimeout(startTimer);
    cancelAnimationFrame(fadeRaf);
    fadeRaf = 0;
    silence();
    stopEq(true);
  };

  const pause = () => {
    onReturn = null;
    cancelPlayback();
    syncUI();
  };

  const showRetry = () => {
    if (!foreground()) return;
    // Expose the real Play control without overwriting the saved dock preference.
    if (minimized) setMinimized(false, { persist: false });
    toast('Music paused. Tap Play to retry.');
  };

  const failStart = () => {
    pause();
    showRetry();
  };

  let tryingLocal = false;
  const loadTrack = (idx, { autoplay = false, startTime = 0, cors = true } = {}) => {
    if (autoplay && !foreground()) return;
    onReturn = null;
    cancelPlayback();
    if (metaAbort) {
      metaAbort();
      metaAbort = null;
    }

    currentIndex = ((idx % tracks.length) + tracks.length) % tracks.length;
    playedBag.add(currentIndex);
    try { localStorage.setItem(STORAGE_LAST, String(currentIndex)); } catch {}
    const t = tracks[currentIndex];

    const supportsLocal = Boolean(t.localSrc && (!t.localSrc.endsWith('.webm') || canPlayWebm));
    const preferLocal = Boolean(CONFIG.useLocalAudio && supportsLocal && !failedLocal.has(currentIndex));
    tryingLocal = preferLocal;
    useCors = cors;
    resetStreamSrc();
    dock.classList.remove('has-analyser');
    audio.crossOrigin = useCors ? 'anonymous' : null;
    audio.src = preferLocal ? t.localSrc : t.previewSrc;
    audio.load();

    if (startTime > 0) {
      const onMeta = () => {
        if (audio.readyState < audio.HAVE_METADATA || audio.currentSrc !== audio.src) return;
        if (Number.isFinite(audio.duration) && startTime < audio.duration - 1) {
          audio.currentTime = startTime;
        }
        cleanup();
      };
      const cleanup = () => {
        audio.removeEventListener('loadedmetadata', onMeta);
        if (metaAbort === cleanup) metaAbort = null;
      };
      metaAbort = cleanup;
      audio.addEventListener('loadedmetadata', onMeta);
    }

    lastCurText = '0:00';
    lastDurText = '--:--';
    lastScrubVal = '0';
    curEl.textContent = lastCurText;
    durEl.textContent = lastDurText;
    fillEl.style.width = '0%';
    scrubEl.setAttribute('aria-valuenow', '0');
    dock.style.setProperty('--prog', '0%');
    if (autoplay) play();
    else syncUI();
  };

  const play = async () => {
    if (!foreground() || wantPlay) return;
    if (audio.error) {
      // A manual retry gets a fresh source, not a repeat of a failed play().
      failedLocal.delete(currentIndex);
      loadTrack(currentIndex);
    }
    const opId = ++playOpId;
    onReturn = null;
    wantPlay = true;
    try { sessionStorage.setItem('adg_entered', '1'); } catch {}

    // Keep play() in the tap handler and start at the chosen volume. Mobile
    // browsers can delay animation frames even while the media clock advances.
    audio.muted = muted;
    audio.volume = muted ? 0 : volume;
    try {
      const started = audio.play();
      // A stalled request must not turn into a surprise start minutes later.
      startTimer = setTimeout(() => {
        if (opId === playOpId && !playing) failStart();
      }, 10000);
      syncUI();
      await started;
      if (!wantPlay || !foreground()) silence();
    } catch (err) {
      if (opId !== playOpId) return;
      if (audio.error && err?.name !== 'NotAllowedError') onSourceError();
      else failStart();
    }
  };

  const togglePlay = () => (wantPlay ? pause() : play());

  const next = ({ announce = false } = {}) => {
    if (!foreground()) return;
    let nextIdx;
    if (shuffle) {
      if (playedBag.size >= tracks.length) playedBag.clear();
      const pool = tracks.map((_, i) => i).filter((i) => !playedBag.has(i) && i !== currentIndex);
      nextIdx = pool.length ? pool[Math.floor(Math.random() * pool.length)] : pickRandomIndex(currentIndex);
    } else {
      nextIdx = (currentIndex + 1) % tracks.length;
    }
    history.push(nextIdx);
    if (history.length > 20) history.shift();
    loadTrack(nextIdx, { autoplay: true });
    if (announce) toast(`Now playing: ${tracks[nextIdx].title}`);
  };

  const prev = () => {
    if (!foreground()) return;
    if (audio.currentTime > 3) {
      audio.currentTime = 0;
      return;
    }
    let prevIdx;
    if (history.length > 1) {
      history.pop();
      prevIdx = history[history.length - 1];
    } else {
      prevIdx = (currentIndex - 1 + tracks.length) % tracks.length;
    }
    loadTrack(prevIdx, { autoplay: true });
  };

  const setMuted = (val, { announce = false } = {}) => {
    muted = !!val;
    if (!muted && volume === 0) {
      volume = 0.38;
      try { localStorage.setItem(STORAGE_VOL, String(volume)); } catch {}
    }
    try { localStorage.setItem(STORAGE_MUTE, muted ? '1' : '0'); } catch {}
    if (playing && !audio.paused && foreground()) {
      if (muted) {
        fadeVolumeTo(0, 30, () => { if (muted) audio.muted = true; });
      } else {
        audio.volume = Math.min(volume, 0.08);
        audio.muted = false;
        fadeVolumeTo(volume, 40);
      }
    } else {
      cancelAnimationFrame(fadeRaf);
      fadeRaf = 0;
      audio.muted = muted || !wantPlay || !foreground();
      audio.volume = muted ? 0 : volume;
    }
    syncUI();
    if (announce) toast(muted ? 'Music muted' : 'Music unmuted');
  };

  const toggleMute = (announce = false) => setMuted(!muted, { announce });

  const toggleQueue = (force) => {
    queueOpen = typeof force === 'boolean' ? force : !queueOpen;
    queuePanel.classList.toggle('is-open', queueOpen);
    queuePanel.inert = !queueOpen;
    queuePanel.setAttribute('aria-hidden', String(!queueOpen));
    queueBtn.classList.toggle('is-active', queueOpen);
    queueBtn.setAttribute('aria-expanded', String(queueOpen));
    if (queueOpen) renderQueue();
  };

  const setMinimized = (val, { persist = true } = {}) => {
    minimized = !!val;
    dock.classList.toggle('is-min', minimized);
    if (minimized) {
      toggleQueue(false);
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        dock.style.setProperty('--prog', `${Math.min(100, Math.max(0, (audio.currentTime / audio.duration) * 100)).toFixed(1)}%`);
      }
    }
    if (persist) {
      try { localStorage.setItem(STORAGE_MIN, minimized ? '1' : '0'); } catch {}
    }
    syncUI();
  };

  // Only a failure of the current source may advance the fallback chain.
  // load() resets audio.error, so a queued error from a replaced track is inert.
  const onSourceError = () => {
    if (!audio.error || !foreground()) return;
    const t = tracks[currentIndex];
    if (tryingLocal && t.previewSrc) {
      failedLocal.add(currentIndex);
      loadTrack(currentIndex, { autoplay: wantPlay });
    } else if (useCors && t.previewSrc) {
      loadTrack(currentIndex, { autoplay: wantPlay, cors: false });
    } else if (wantPlay) failStart();
  };
  audio.addEventListener('error', onSourceError);

  audio.addEventListener('loadedmetadata', () => {
    const dur = fmtSec(audio.duration);
    if (dur !== lastDurText) {
      lastDurText = dur;
      durEl.textContent = dur;
    }
  });
  audio.addEventListener('timeupdate', () => {
    if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
    const pct = Math.min(100, Math.max(0, (audio.currentTime / audio.duration) * 100));
    fillEl.style.width = `${pct.toFixed(2)}%`;
    if (minimized) dock.style.setProperty('--prog', `${pct.toFixed(1)}%`);
    const cur = fmtSec(audio.currentTime);
    if (cur !== lastCurText) {
      lastCurText = cur;
      curEl.textContent = cur;
    }
    const dur = fmtSec(audio.duration);
    if (dur !== lastDurText) {
      lastDurText = dur;
      durEl.textContent = dur;
    }
    const rounded = String(Math.round(pct));
    if (rounded !== lastScrubVal) {
      lastScrubVal = rounded;
      scrubEl.setAttribute('aria-valuenow', rounded);
    }
  });
  audio.addEventListener('ended', () => {
    if (wantPlay && playing && audio.ended && foreground()) next();
  });
  const guardPlayback = () => {
    if (wantPlay && foreground()) return true;
    // Also catch late browser/OS media-control starts, including after a pause.
    silence();
    return false;
  };
  audio.addEventListener('play', guardPlayback);
  audio.addEventListener('playing', (event) => {
    if (!guardPlayback() || !event.isTrusted || audio.paused || audio.ended || audio.error || audio.currentSrc !== audio.src) return;
    clearTimeout(startTimer);
    playing = true;
    syncUI();
    attachAnalyser();
    // Route hardware controls through the same visibility and intent checks.
    try {
      navigator.mediaSession?.setActionHandler('play', play);
      navigator.mediaSession?.setActionHandler('pause', pause);
    } catch {}
  });
  audio.addEventListener('pause', () => {
    // A native pause cancels intent; an old queued pause must not kill a new play.
    if (wantPlay && audio.paused && !audio.ended && !audio.error) pause();
  });

  // UI interactions
  playBtn.addEventListener('click', togglePlay);
  nextBtn.addEventListener('click', () => next());
  prevBtn.addEventListener('click', prev);
  muteBtn.addEventListener('click', () => toggleMute(false));
  shuffleBtn.addEventListener('click', () => {
    shuffle = !shuffle;
    syncUI();
    toast(shuffle ? 'Shuffle on' : 'Shuffle off');
  });
  volSlider.addEventListener('input', () => {
    volume = Math.min(1, Math.max(0, parseFloat(volSlider.value) || 0));
    muted = volume === 0;
    cancelAnimationFrame(fadeRaf);
    fadeRaf = 0;
    audio.muted = muted || !wantPlay || !foreground();
    audio.volume = volume;
    try {
      localStorage.setItem(STORAGE_VOL, String(volume));
      localStorage.setItem(STORAGE_MUTE, muted ? '1' : '0');
    } catch {}
    syncUI();
  });
  queueBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleQueue();
    // Keyboard and assistive activations move into the tracklist; pointer
    // users can continue to scan or click without a forced focus change.
    if (queueOpen && e.detail === 0) {
      focusQueueTrack(queueList.querySelector('[aria-current="true"]') || queueList.firstElementChild);
    }
  });
  minBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    setMinimized(true);
    if (e.detail === 0) artBtn.focus({ preventScroll: true });
  });
  artBtn.addEventListener('click', () => {
    if (minimized) setMinimized(false);
    else togglePlay();
  });
  dock.addEventListener('click', (e) => {
    if (minimized && e.target === dock) setMinimized(false);
  });
  document.addEventListener('click', (e) => {
    if (queueOpen && !dock.contains(e.target)) toggleQueue(false);
  });

  // Scrubber seeking (mouse + touch + keyboard)
  const seekAt = (clientX) => {
    if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
    const rect = scrubEl.getBoundingClientRect();
    if (!Number.isFinite(clientX) || !(rect.width > 0)) return;
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    audio.currentTime = ratio * audio.duration;
  };
  let activeScrub = null;
  scrubEl.addEventListener('pointerdown', (e) => {
    if (activeScrub !== null || e.isPrimary === false || e.button !== 0) return;
    activeScrub = e.pointerId;
    scrubEl.classList.add('is-dragging');
    try { scrubEl.setPointerCapture?.(e.pointerId); } catch {
      activeScrub = null; scrubEl.classList.remove('is-dragging'); return;
    }
    seekAt(e.clientX);
  });
  scrubEl.addEventListener('pointermove', (e) => {
    if (e.pointerId === activeScrub) seekAt(e.clientX);
  });
  const endScrub = (e) => {
    if (e.pointerId !== activeScrub) return;
    activeScrub = null;
    scrubEl.classList.remove('is-dragging');
  };
  scrubEl.addEventListener('pointerup', endScrub);
  scrubEl.addEventListener('pointercancel', endScrub);
  scrubEl.addEventListener('lostpointercapture', endScrub);
  scrubEl.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || !Number.isFinite(audio.duration)) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); audio.currentTime = Math.min(audio.duration, audio.currentTime + 5); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); audio.currentTime = Math.max(0, audio.currentTime - 5); }
  });

  const syncVisibility = () => {
    if (!foreground()) {
      // The two hide events can arrive in either order. Only the first can
      // capture an active request. A buffered or muted start is not consent
      // to begin making sound later.
      if (wantPlay) {
        const audible = playing && !audio.paused && !audio.ended && !audio.error &&
          audio.readyState >= audio.HAVE_FUTURE_DATA && !muted && !audio.muted && audio.volume > 0;
        onReturn = audible ? 'resume' : muted ? null : 'retry';
      }
      cancelPlayback();
      syncUI();
    } else if (onReturn) {
      const resume = onReturn === 'resume' && !audio.error && !audio.ended;
      onReturn = null; // Consume once, even if the browser blocks this resume.
      if (resume) play();
      else showRetry();
    }
  };
  document.addEventListener('visibilitychange', syncVisibility);
  addEventListener('pagehide', () => { pageAway = true; syncVisibility(); });
  addEventListener('pageshow', () => { pageAway = false; syncVisibility(); });

  // Soft navigation keeps this element alive. A new document may restore a
  // track and position, never playback permission from storage.
  loadTrack(currentIndex, {
    autoplay: false,
    startTime: savedSession?.time || 0,
  });

  // Opt in to music explicitly; the video itself is always silent.
  if (hasGate && gateEl) {
    const enterBtn = $('#gate-enter');
    const muteEnterBtn = $('#gate-enter-muted');
    const rerollBtn = $('#gate-reroll');
    const rain = $('#rain-control');
    const theme = $('.theme-toggle');
    if (rain) gateEl.append(rain);
    if (theme) gateEl.append(theme);
    const behindEls = [$('header.nav'), $('main'), dock].filter(Boolean);
    let entered = false;

    behindEls.forEach((el) => { el.inert = true; });
    requestAnimationFrame(() => enterBtn?.focus({ preventScroll: true }));

    const onGateKey = (e) => {
      if (!document.documentElement.classList.contains('gate-pending')) {
        removeEventListener('keydown', onGateKey);
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        enterSite(true);
      }
    };

    const enterSite = (startMuted) => {
      if (entered) return;
      entered = true;
      removeEventListener('keydown', onGateKey);
      behindEls.forEach((el) => { el.inert = false; });
      try { sessionStorage.setItem('adg_entered', '1'); } catch {}
      setMuted(startMuted);
      if (!startMuted) play();

      if (rain) gateEl.before(rain);
      if (theme) $('.nav').append(theme);
      gateEl.classList.add('is-leaving');
      gateEl.inert = true;
      document.documentElement.classList.remove('gate-pending');
      document.dispatchEvent(new CustomEvent('adg:entered'));
      $('#profile-title')?.focus({ preventScroll: true });

      setTimeout(() => {
        document.documentElement.classList.add('has-entered');
        gateEl.remove();
      }, reduceMotion ? 0 : 260);
    };

    rerollBtn?.addEventListener('click', () => loadTrack(pickRandomIndex(currentIndex), { autoplay: false }));
    muteEnterBtn?.addEventListener('click', () => enterSite(true));
    enterBtn?.addEventListener('click', () => enterSite(false));
    addEventListener('keydown', onGateKey);
  }

  return {
    togglePlay,
    next,
    prev,
    toggleMute,
    loadTrack,
    isQueueOpen: () => queueOpen,
    closeQueue: (restoreFocus = false) => {
      if (!queueOpen) return;
      toggleQueue(false);
      if (restoreFocus) queueBtn.focus();
    },
  };
})();

// Command menu ( / or Ctrl+K ). Built the first time it opens.
const COMMANDS = [
  { name: 'profile', desc: 'Open my Discord profile', icon: 'discord', tag: '↗', run: () => openTab(CONFIG.discordProfileUrl) },
  { name: 'copy', desc: 'Copy my Discord username', icon: 'copy', run: () => copyDiscord() },
  { name: 'discord', desc: 'Join my Discord server', icon: 'discord', tag: '↗', run: () => openTab(CONFIG.discordInvite) },
  { name: 'portfolio', desc: 'Projects, bot demo and pricing', icon: 'grid', run: () => go('/portfolio.html') },
  { name: 'greenville', desc: 'Greenville Roleplay Bot', icon: 'bot', run: () => go('/portfolio.html#greenville') },
  { name: 'reflekt', desc: 'Video export for Premiere Pro', icon: 'code', run: () => go('/portfolio.html#reflekt') },
  { name: 'pricing', desc: 'What I build and what it costs', icon: 'tag', run: () => go('/portfolio.html#pricing') },
  { name: 'demo', desc: 'Try the simulated bot demo', icon: 'play', run: () => go('/portfolio.html#greenville-demo') },
  { name: 'music', desc: 'Play or pause background music', icon: 'music', run: () => music?.togglePlay() },
  { name: 'skip', desc: 'Skip to next random track', icon: 'next', run: () => music?.next({ announce: true }) },
  { name: 'mute', desc: 'Mute or unmute background music', icon: 'mute', run: () => music?.toggleMute(true) },
  { name: 'github', desc: 'Code and projects', icon: 'github', tag: '↗', run: () => openTab('https://github.com/a-DuckGod') },
  { name: 'youtube', desc: 'Videos', icon: 'youtube', tag: '↗', run: () => openTab('https://www.youtube.com/@aDuckGod') },
  { name: 'twitch', desc: 'Streams', icon: 'twitch', tag: '↗', run: () => openTab('https://www.twitch.tv/a_duckgod') },
  { name: 'home', desc: 'Back to the start', icon: 'home', run: () => go('/') },
];

const palette = {
  el: null,
  input: null,
  list: null,
  items: [],
  index: 0,
  lastFocus: null,

  build() {
    const el = document.createElement('div');
    el.className = 'palette';

    const pal = document.createElement('div');
    pal.className = 'pal';
    pal.setAttribute('role', 'dialog');
    pal.setAttribute('aria-modal', 'true');
    pal.setAttribute('aria-label', 'Commands');

    const head = document.createElement('div');
    head.className = 'pal-head';

    const slash = document.createElement('span');
    slash.className = 'pal-slash';
    slash.textContent = '/';

    const input = document.createElement('input');
    input.type = 'text';
    input.placeholder = 'Type a command';
    input.setAttribute('aria-label', 'Search commands');
    input.setAttribute('role', 'combobox');
    input.setAttribute('aria-expanded', 'true');
    input.setAttribute('aria-controls', 'pal-list');
    input.autocomplete = 'off';
    input.spellcheck = false;

    const close = document.createElement('button');
    close.className = 'pal-close';
    close.type = 'button';
    close.setAttribute('aria-label', 'Close commands');
    close.title = 'Close (Esc)';
    close.textContent = '×';
    close.addEventListener('click', () => this.close());
    head.append(slash, input, close);

    const title = document.createElement('p');
    title.className = 'pal-title';
    title.textContent = 'Commands';

    const list = document.createElement('ul');
    list.className = 'pal-list';
    list.id = 'pal-list';
    list.setAttribute('role', 'listbox');

    const foot = document.createElement('div');
    foot.className = 'pal-foot';
    const moveHint = document.createElement('span');
    const upKbd = document.createElement('kbd');
    upKbd.textContent = '↑';
    const downKbd = document.createElement('kbd');
    downKbd.textContent = '↓';
    moveHint.append(upKbd, downKbd, ' move');
    const runHint = document.createElement('span');
    const enterKbd = document.createElement('kbd');
    enterKbd.textContent = '↵';
    runHint.append(enterKbd, ' run');
    foot.append(moveHint, runHint);

    pal.append(head, title, list, foot);
    el.append(pal);
    document.body.append(el);
    this.el = el;
    this.input = input;
    this.list = list;

    this.input.addEventListener('input', () => {
      if (this.input.value.startsWith('/')) this.input.value = this.input.value.replace(/^\/+/, '');
      this.index = 0;
      this.render();
    });
    this.input.addEventListener('keydown', (e) => {
      if (e.isComposing || e.keyCode === 229) return;
      const count = Math.max(1, this.items.length);
      if (e.key === 'ArrowDown') { e.preventDefault(); this.select((this.index + 1) % count); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); this.select((this.index - 1 + count) % count); }
      else if (e.key === 'Enter') { e.preventDefault(); this.run(this.index); }
    });
    el.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab') return;
      e.preventDefault();
      (document.activeElement === input ? close : input).focus();
    });
    el.addEventListener('click', (e) => { if (e.target === el) this.close(); });
  },

  render() {
    const q = this.input.value.trim().replace(/^\//, '').toLowerCase();
    this.items = COMMANDS.filter((c) => !q || c.name.includes(q) || c.desc.toLowerCase().includes(q));
    if (q) {
      const rank = (c) => c.name === q ? 0 : c.name.startsWith(q) ? 1 : c.name.includes(q) ? 2 : 3;
      this.items.sort((a, b) => rank(a) - rank(b));
    }
    this.list.replaceChildren();
    if (!this.items.length) {
      this.input.removeAttribute('aria-activedescendant');
      const empty = document.createElement('li');
      empty.className = 'pal-empty';
      empty.textContent = 'No command found';
      this.list.append(empty);
      return;
    }
    const SVG_NS = 'http://www.w3.org/2000/svg';
    this.items.forEach((cmd, i) => {
      const li = document.createElement('li');
      li.className = 'pal-item';
      li.id = `pal-${cmd.name}`;
      li.setAttribute('role', 'option');

      const ic = document.createElement('span');
      ic.className = 'pal-ic';
      const svg = document.createElementNS(SVG_NS, 'svg');
      const use = document.createElementNS(SVG_NS, 'use');
      use.setAttribute('href', `${ICONS}#i-${cmd.icon}`);
      svg.append(use);
      ic.append(svg);

      const textWrap = document.createElement('span');
      const nameEl = document.createElement('span');
      nameEl.className = 'pal-name';
      nameEl.textContent = `/${cmd.name}`;
      const descEl = document.createElement('span');
      descEl.className = 'pal-desc';
      descEl.textContent = cmd.desc;
      textWrap.append(nameEl, descEl);

      li.append(ic, textWrap);
      if (cmd.tag) {
        const tagEl = document.createElement('span');
        tagEl.className = 'pal-tag';
        tagEl.textContent = cmd.tag + '\uFE0E';
        li.append(tagEl);
      }

      li.addEventListener('mousemove', () => { if (this.index !== i) this.select(i); });
      li.addEventListener('click', () => this.run(i));
      this.list.append(li);
    });
    this.select(this.index);
  },

  select(i) {
    this.index = i;
    $$('.pal-item', this.list).forEach((li, n) => li.setAttribute('aria-selected', n === i));
    const current = this.items[i];
    if (!current) return;
    this.input.setAttribute('aria-activedescendant', `pal-${current.name}`);
    $(`#pal-${current.name}`)?.scrollIntoView({ block: 'nearest' });
  },

  open() {
    if ($('.lightbox.open')) return;
    // The focused track becomes inert when its drawer closes. Save the
    // remaining Tracklist control as the return point for Commands.
    music?.closeQueue(Boolean(document.activeElement?.closest('.music-queue')));
    if (!this.el) this.build();
    this.lastFocus = document.activeElement;
    this.input.value = '';
    this.index = 0;
    this.el.classList.add('open');
    this.render();
    this.input.focus({ preventScroll: true });
  },

  close() {
    if (!this.el) return;
    this.el.classList.remove('open');
    this.lastFocus?.focus?.({ preventScroll: true });
  },

  get isOpen() { return !!this.el?.classList.contains('open'); },

  run(i) {
    const cmd = this.items[i];
    if (!cmd) return;
    this.close();
    cmd.run();
  },
};

$$('[data-palette]').forEach((btn) => btn.addEventListener('click', () => palette.open()));
addEventListener('keydown', (e) => {
  if (e.isComposing || e.keyCode === 229) return;
  if (document.documentElement.classList.contains('gate-pending')) return;
  const lbOpen = Boolean($('.lightbox.open'));
  const active = document.activeElement;
  const isRange = active?.tagName === 'INPUT' && active.type === 'range';
  const typing = (!isRange && /^(INPUT|TEXTAREA|SELECT)$/.test(active?.tagName)) || active?.isContentEditable;
  if (e.key === 'Escape') {
    if (lbOpen) return; // handled by lightbox listener
    if (palette.isOpen) {
      e.preventDefault();
      palette.close();
    } else if (music?.isQueueOpen()) {
      e.preventDefault();
      music.closeQueue(true);
    }
    return;
  }
  if (lbOpen) return;
  if ((e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !typing && !palette.isOpen) || ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'k')) {
    e.preventDefault();
    palette.isOpen ? palette.close() : palette.open();
  } else if (e.key.toLowerCase() === 'm' && !e.ctrlKey && !e.metaKey && !e.altKey && !typing && !palette.isOpen) {
    music?.toggleMute(true);
  }
});

// Discord demo on the portfolio page (page-scoped)
function mountChatDemo(signal, cleanups) {
  const chat = $('#chat');
  if (!chat) return;
  const log = $('.dc-log', chat);
  const startup = $('#startup', chat);
  const ea = $('#ea', chat);
  const release = $('#release', chat);
  const typing = $('.dc-typing', chat);
  const gem = $('.dc-gem', chat);
  const reactBtn = $('[data-react]', chat);
  const countEl = $('[data-react-count]', chat);
  const replyTpl = $('#reply-tpl');
  const SESSION_CODE = '1A2B3';
  const REPLIES = {
    ea: {
      member: { text: '🔒 Early Access is only for server boosters and the Early Access role.' },
      booster: { text: 'Here\'s the Early Access private server code:', code: SESSION_CODE },
    },
    join: { text: 'Here\'s the private server code:', code: SESSION_CODE },
  };
  let role = 'member';
  let baseCount = 6;
  let userReacted = false;
  let goalReached = false;
  let timers = [];

  const clearTimers = () => {
    timers.forEach((t) => clearTimeout(t));
    timers = [];
  };
  const clearReplies = () => $$('.is-ephemeral', log).forEach((m) => m.remove());
  const syncCount = () => {
    if (!reactBtn || !countEl) return;
    countEl.textContent = String(baseCount + (userReacted ? 1 : 0));
    reactBtn.classList.toggle('is-on', userReacted);
    reactBtn.setAttribute('aria-pressed', userReacted);
  };
  const revealMsg = (el) => {
    el.classList.remove('is-pending', 'is-fresh');
    void el.offsetWidth;
    el.classList.add('is-fresh');
    log.scrollTop = log.scrollHeight;
  };

  const triggerSessionFlow = () => {
    if (goalReached || signal.aborted) return;
    goalReached = true;
    clearTimers();
    timers.push(setTimeout(() => {
      if (!signal.aborted) revealMsg(ea);
    }, 1000));
    timers.push(setTimeout(() => {
      if (!signal.aborted) typing.classList.add('on');
    }, 6800));
    timers.push(setTimeout(() => {
      if (signal.aborted) return;
      typing.classList.remove('on');
      revealMsg(release);
    }, 8000));
  };

  // Scroll just the chat, not the page, and leave the triggering action in
  // view when there is room for it alongside the response.
  const showInLog = (el) => {
    const bounds = log.getBoundingClientRect();
    const rect = el.getBoundingClientRect();
    if (rect.bottom > bounds.bottom) log.scrollTop += rect.bottom - bounds.bottom + 8;
    else if (rect.top < bounds.top) log.scrollTop += rect.top - bounds.top - 8;
  };

  const reply = (action, { text, code }) => {
    clearReplies();
    const msg = replyTpl.content.firstElementChild.cloneNode(true);
    msg.classList.add('is-fresh');
    $('.dc-text', msg).textContent = text;
    const codeBlock = $('.dc-codeblock', msg);
    if (code && codeBlock) {
      $('[data-code-text]', codeBlock).textContent = code;
      const copyBtn = $('[data-copy-code]', codeBlock);
      copyBtn.dataset.copyCode = code;
      copyBtn.addEventListener('click', () => copyText(code, `Copied ${code}`, `Private server code: ${code}`), { signal });
      codeBlock.hidden = false;
    }
    $('[data-dismiss]', msg).addEventListener('click', () => {
      msg.remove();
      action.focus({ preventScroll: true });
      showInLog(action);
    }, { signal });
    // Release is pre-rendered but hidden until its timer fires. Appending
    // here would put even an earlier private reply below the future release.
    action.closest('.dc-msg').after(msg);
    showInLog(msg);
  };

  const play = () => {
    if (signal.aborted) return;
    clearTimers();
    clearReplies();
    typing.classList.remove('on');
    baseCount = 6;
    userReacted = false;
    goalReached = false;
    ea.classList.toggle('is-mentioned', role === 'booster');
    if (reduceMotion) {
      baseCount = 7;
      goalReached = true;
      syncCount();
      startup.classList.remove('is-pending');
      ea.classList.remove('is-pending');
      release.classList.remove('is-pending');
      log.scrollTop = log.scrollHeight;
      return;
    }
    syncCount();
    startup.classList.add('is-pending');
    ea.classList.add('is-pending');
    release.classList.add('is-pending');
    typing.classList.add('on');
    timers.push(setTimeout(() => {
      if (signal.aborted) return;
      typing.classList.remove('on');
      revealMsg(startup);
      timers.push(setTimeout(() => {
        if (signal.aborted || goalReached) return;
        baseCount = 7;
        syncCount();
        triggerSessionFlow();
      }, 6000));
    }, 1100));
  };

  $('[data-act="ea"]', chat)?.addEventListener('click', (e) => reply(e.currentTarget, REPLIES.ea[role]), { signal });
  $('[data-act="join"]', chat)?.addEventListener('click', (e) => reply(e.currentTarget, REPLIES.join), { signal });
  $('#replay')?.addEventListener('click', play, { signal });

  reactBtn?.addEventListener('click', () => {
    userReacted = !userReacted;
    syncCount();
    if (baseCount + (userReacted ? 1 : 0) >= 7) triggerSessionFlow();
  }, { signal });

  $$('[data-role]').forEach((btn) => btn.addEventListener('click', () => {
    role = btn.dataset.role;
    $$('[data-role]').forEach((b) => b.setAttribute('aria-pressed', b === btn));
    gem.toggleAttribute('hidden', role !== 'booster');
    ea.classList.toggle('is-mentioned', role === 'booster');
    clearReplies();
    // Keep the Early Access action visible when changing roles, including
    // after the release message has scrolled past it on a narrow screen.
    if (!ea.classList.contains('is-pending')) {
      log.scrollTop += ea.getBoundingClientRect().bottom - log.getBoundingClientRect().bottom + 8;
    }
  }, { signal }));

  const io = new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    play();
  }, { threshold: 0.35 });
  io.observe(chat);
  cleanups.push(() => {
    clearTimers();
    io.disconnect();
  });
}

// Typewriter prompt demo on the AI Media Generation card (page-scoped)
function mountPromptTyper(signal, cleanups) {
  const promptEl = $('[data-prompts]');
  if (!promptEl || reduceMotion) return;
  const prompts = promptEl.dataset.prompts.split('|').filter(Boolean);
  const goBtn = promptEl.closest('.prompt')?.querySelector('.prompt-go');
  if (prompts.length <= 1) return;

  let idx = 0;
  let charIdx = prompts[0].length;
  let deleting = true;
  let visible = false;
  let timer = 0;
  let pulseTimer = 0;

  const stop = () => {
    clearTimeout(timer);
    clearTimeout(pulseTimer);
    timer = 0;
    pulseTimer = 0;
  };

  const schedule = (ms) => {
    stop();
    if (signal.aborted || !visible || document.hidden) return;
    timer = setTimeout(tick, ms);
  };

  const tick = () => {
    timer = 0;
    if (signal.aborted || !visible || document.hidden) return;
    const full = prompts[idx];
    if (deleting) {
      promptEl.classList.add('is-typing');
      charIdx--;
      promptEl.textContent = full.slice(0, charIdx);
      if (charIdx > 0) {
        schedule(18);
      } else {
        deleting = false;
        idx = (idx + 1) % prompts.length;
        promptEl.classList.remove('is-typing');
        schedule(420);
      }
    } else {
      promptEl.classList.add('is-typing');
      charIdx++;
      promptEl.textContent = full.slice(0, charIdx);
      if (charIdx < full.length) {
        schedule(34 + Math.random() * 24);
      } else {
        deleting = true;
        promptEl.classList.remove('is-typing');
        if (goBtn) {
          goBtn.classList.add('is-pulse');
          pulseTimer = setTimeout(() => goBtn.classList.remove('is-pulse'), 240);
        }
        schedule(2400);
      }
    }
  };

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else if (visible && !timer) schedule(600);
  }, { signal });

  let io = null;
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !timer && !document.hidden) schedule(1400);
      else if (!visible) stop();
    }, { threshold: 0.25 });
    io.observe(promptEl);
  } else {
    visible = true;
    schedule(1800);
  }

  cleanups.push(() => {
    stop();
    io?.disconnect();
  });
}

// Persistent screenshot lightbox (delegated across SPA swaps, click + keyboard accessible)
const lightbox = (() => {
  let lb = null;
  let lbImg = null;
  let lbCap = null;
  let lbCloseBtn = null;
  let lbLastFocus = null;

  const close = (restoreFocus = true) => {
    if (!lb?.classList.contains('open')) return;
    lb.classList.remove('open');
    if (restoreFocus && lbLastFocus?.isConnected) lbLastFocus.focus?.();
  };

  const open = (img) => {
    music?.closeQueue(false);
    if (palette.isOpen) palette.close();
    lbLastFocus = document.activeElement;
    if (!lb) {
      lb = document.createElement('div');
      lb.className = 'lightbox';
      lb.setAttribute('role', 'dialog');
      lb.setAttribute('aria-modal', 'true');
      lb.setAttribute('aria-label', 'Screenshot preview');
      lbCloseBtn = document.createElement('button');
      lbCloseBtn.className = 'lightbox-close';
      lbCloseBtn.type = 'button';
      lbCloseBtn.setAttribute('aria-label', 'Close screenshot');
      lbCloseBtn.textContent = '\u00d7';
      lbImg = document.createElement('img');
      lbImg.alt = '';
      lbCap = document.createElement('p');
      lbCap.className = 'lightbox-cap';
      lb.append(lbCloseBtn, lbImg, lbCap);
      lbCloseBtn.addEventListener('click', () => close(true));
      lb.addEventListener('click', (e) => { if (e.target === lb) close(true); });
      document.body.append(lb);
    }
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    lbCap.textContent = img.alt;
    lb.classList.add('open');
    lbCloseBtn?.focus();
  };

  const triggerFrom = (target) => {
    const fig = target?.closest?.('.shot');
    if (!fig || fig.classList.contains('empty')) return false;
    const img = $('img', fig);
    if (!img) return false;
    open(img);
    return true;
  };

  document.addEventListener('click', (e) => {
    if (e.target.closest?.('.shot')) triggerFrom(e.target);
  });
  document.addEventListener('keydown', (e) => {
    if (lb?.classList.contains('open')) {
      if (e.key === 'Escape') {
        e.preventDefault();
        close(true);
      } else if (e.key === 'Tab') {
        e.preventDefault();
        lbCloseBtn?.focus();
      }
      return;
    }
    if ((e.key === 'Enter' || e.key === ' ') && e.target?.matches?.('.shot')) {
      e.preventDefault();
      triggerFrom(e.target);
    }
  });

  return { open, close, get isOpen() { return !!lb?.classList.contains('open'); } };
})();

// Instant SPA Soft-Navigation Router (keeps <audio>, .music-dock, .bg, and <header.nav> alive across Home <-> Portfolio)
const router = (() => {
  const pageCache = new Map();
  const inflight = new Map();
  let pageAC = null;
  let pageCleanups = [];
  let navSeq = 0;

  const normalizeRoute = (urlObj) => {
    if (!urlObj || urlObj.origin !== location.origin) return null;
    const p = urlObj.pathname.replace(/\/+$/, '') || '/';
    if (p === '/' || p === '/index.html') return '/';
    if (p === '/portfolio.html' || p === '/portfolio') return '/portfolio.html';
    return null;
  };

  let currentRoute = normalizeRoute(new URL(location.href));

  const collectExtraStyles = (doc) =>
    $$('link[rel="stylesheet"][href]', doc)
      .map((l) => l.getAttribute('href'))
      .filter((href) => href && /^https?:\/\//i.test(href));

  const ensureStyles = (hrefs = []) => {
    for (const href of hrefs) {
      if (document.head.querySelector(`link[rel="stylesheet"][href="${CSS.escape(href)}"]`)) continue;
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = href;
      document.head.append(link);
    }
  };

  const bindImageFallbacks = (root = document, signal) => {
    $$('img[data-fallback]', root).forEach((img) => {
      const applyFallback = () => {
        if (img.dataset.fallbackApplied) return;
        img.dataset.fallbackApplied = '1';
        img.src = img.dataset.fallback;
        if (img.dataset.fallbackClass) img.className = img.dataset.fallbackClass;
      };
      img.addEventListener('error', applyFallback, signal ? { once: true, signal } : { once: true });
      if (img.complete && img.naturalWidth === 0) applyFallback();
    });
  };
  bindImageFallbacks($('#enter-gate') || document);

  const extractPage = (doc) => {
    const main = doc.querySelector('main');
    if (!main) return null;
    const foot = doc.querySelector('footer.site-foot');
    const desc = doc.querySelector('meta[name="description"]')?.getAttribute('content') || '';
    return {
      title: doc.title || document.title,
      description: desc,
      mainClass: main.className,
      mainNode: main.cloneNode(true),
      footNode: foot ? foot.cloneNode(true) : null,
      extraStyles: collectExtraStyles(doc),
    };
  };

  // Seed cache with the clean initial DOM BEFORE mountPage mutates .reveal / #chat
  if (currentRoute) {
    const initialSnap = extractPage(document);
    if (initialSnap) pageCache.set(currentRoute, initialSnap);
  }

  const fetchPage = (route) => {
    if (pageCache.has(route)) return Promise.resolve(pageCache.get(route));
    if (inflight.has(route)) return inflight.get(route);
    const p = fetch(route, { credentials: 'same-origin' })
      .then((res) => (res.ok ? res.text() : null))
      .then((html) => {
        if (!html) return null;
        const doc = new DOMParser().parseFromString(html, 'text/html');
        const entry = extractPage(doc);
        if (entry) {
          pageCache.set(route, entry);
          // Warm extra styles in the background before the user clicks
          ensureStyles(entry.extraStyles);
        }
        return entry;
      })
      .catch(() => null)
      .finally(() => inflight.delete(route));
    inflight.set(route, p);
    return p;
  };

  const prefetch = (route) => {
    if (!route || pageCache.has(route) || inflight.has(route)) return;
    fetchPage(route);
  };

  const syncNav = (route) => {
    $$('.nav .tabs a').forEach((a) => {
      try {
        const r = normalizeRoute(new URL(a.href, location.href));
        if (r && r === route) a.setAttribute('aria-current', 'page');
        else a.removeAttribute('aria-current');
      } catch {}
    });
  };

  const unmountPage = () => {
    pageAC?.abort();
    pageAC = null;
    for (const fn of pageCleanups) {
      try { fn(); } catch {}
    }
    pageCleanups = [];
  };

  const mountPage = () => {
    unmountPage();
    pageAC = new AbortController();
    const { signal } = pageAC;
    const cleanups = pageCleanups;

    $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
    bindImageFallbacks($('main') || document, signal);
    mountReflection(signal);
    mountDuckAvatar(signal);
    mountReveals(cleanups);
    mountDiscordPresence(signal, cleanups);
    mountChatDemo(signal, cleanups);
    mountPromptTyper(signal, cleanups);
  };

  const scrollToHash = (hash, { smooth = false, moveFocus = false } = {}) => {
    if (!hash) return false;
    let id;
    try { id = decodeURIComponent(hash.slice(1)); } catch { return false; }
    const target = id ? document.getElementById(id) : null;
    if (!target) return false;
    if (moveFocus) {
      const focusTarget = target.matches('h1, h2, h3, h4, h5, h6') ? target
        : target.querySelector('h1, h2, h3, h4, h5, h6') || target;
      if (!focusTarget.hasAttribute('tabindex')) focusTarget.tabIndex = -1;
      focusTarget.focus({ preventScroll: true });
    }
    target.scrollIntoView({ behavior: smooth && !reduceMotion ? 'smooth' : 'auto', block: 'start' });
    return true;
  };

  const navigate = async (targetUrl, { push = true, restoreScroll = false } = {}) => {
    let url;
    try { url = new URL(targetUrl, location.href); } catch { location.href = targetUrl; return; }
    const route = normalizeRoute(url);
    if (!route) {
      location.href = url.href;
      return;
    }

    // Same-route click (e.g. clicking active tab or hash jump on current page)
    if (route === currentRoute) {
      if (palette.isOpen) palette.close();
      lightbox.close(false);
      music?.closeQueue(false);
      if (url.hash) {
        if (push && url.hash !== location.hash) {
          history.replaceState({ ...(history.state || {}), scrollY }, '');
          history.pushState({ scrollY: 0 }, '', route + url.hash);
        }
        scrollToHash(url.hash, { smooth: push, moveFocus: push });
      } else if (push) {
        if (location.hash) history.pushState({ scrollY: 0 }, '', route);
        scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      } else if (restoreScroll && Number.isFinite(history.state?.scrollY)) {
        scrollTo(0, history.state.scrollY);
      }
      return;
    }

    const seq = ++navSeq;
    const entry = pageCache.get(route) || await fetchPage(route);
    if (seq !== navSeq) return;
    if (!entry) {
      location.href = url.href;
      return;
    }

    if (palette.isOpen) palette.close();
    lightbox.close(false);
    music?.closeQueue(false);

    if (push) {
      try { history.replaceState({ ...(history.state || {}), scrollY }, ''); } catch {}
    }

    unmountPage();
    ensureStyles(entry.extraStyles);

    if (push) {
      history.pushState({ scrollY: 0 }, '', route + url.hash);
    }

    document.title = entry.title;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl && entry.description) descEl.setAttribute('content', entry.description);

    const oldMain = document.querySelector('main');
    const newMain = document.importNode(entry.mainNode, true);
    newMain.className = entry.mainClass;
    // The initial home snapshot can be cached while the entry dialog is active.
    newMain.inert = false;
    if (!reduceMotion && !newMain.classList.contains('home')) {
      newMain.classList.add('page-swap');
    }

    if (oldMain) oldMain.replaceWith(newMain);
    else document.body.append(newMain);

    document.querySelector('footer.site-foot')?.remove();
    if (entry.footNode) {
      newMain.after(document.importNode(entry.footNode, true));
    }

    currentRoute = route;
    syncNav(route);
    try { sessionStorage.setItem('adg_entered', '1'); } catch {}

    mountPage();

    if (url.hash) {
      if (!scrollToHash(url.hash, { moveFocus: push })) scrollTo(0, 0);
    } else if (restoreScroll && Number.isFinite(history.state?.scrollY)) {
      scrollTo(0, history.state.scrollY);
    } else {
      scrollTo(0, 0);
    }
  };

  // Wire command palette go() through SPA router
  spaNavigate = (path) => navigate(path, { push: true });

  // Intercept internal same-origin links
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest?.('a[href]');
    if (!a) return;
    if ((a.target && a.target !== '_self') || a.hasAttribute('download') || a.hasAttribute('data-soon')) return;
    const rawHref = a.getAttribute('href');
    // A real same-page link should focus its destination, just like a link
    // from Home. Leave bare placeholders and modified clicks to the browser.
    if (!rawHref || rawHref === '#') return;
    let url;
    try { url = new URL(a.href, location.href); } catch { return; }
    const route = normalizeRoute(url);
    if (!route) return;
    e.preventDefault();
    navigate(url.href, { push: true });
  });

  // Prefetch sibling route on pointer hover / keyboard focus
  const warmFromTarget = (target) => {
    const a = target?.closest?.('a[href]');
    if (!a) return;
    try {
      const route = normalizeRoute(new URL(a.href, location.href));
      if (route && route !== currentRoute) prefetch(route);
    } catch {}
  };
  document.addEventListener('pointerover', (e) => warmFromTarget(e.target), { passive: true });
  document.addEventListener('focusin', (e) => warmFromTarget(e.target));

  // Browser Back / Forward support
  addEventListener('popstate', () => {
    navigate(location.href, { push: false, restoreScroll: true });
  });

  // Background prefetch of the sibling page shortly after load so even the very first click is instant
  const sibling = currentRoute === '/' ? '/portfolio.html' : '/';
  const warmSibling = () => prefetch(sibling);
  if ('requestIdleCallback' in window) requestIdleCallback(warmSibling, { timeout: 400 });
  else setTimeout(warmSibling, 250);

  // Initial mount
  mountPage();
  return { navigate, prefetch };
})();

document.dispatchEvent(new Event('adg:ready'));
