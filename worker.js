const SECURITY_HEADERS = {
  "content-type": "text/html; charset=utf-8",
  "strict-transport-security": "max-age=31536000; includeSubDomains",
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  "content-security-policy":
    "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https://i.scdn.co https://*.spotifycdn.com https://cdn.discordapp.com https://media.discordapp.net; media-src 'self' https://p.scdn.co; connect-src 'self' https://api.lanyard.rest wss://api.lanyard.rest; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; object-src 'none'; upgrade-insecure-requests",
};

// Workers Static Assets returns the whole file even for Safari's two-byte
// media probes. Keep the Worker path and buffering limited to the local tracks and silent rain loop.
const MEDIA = new Set([
  "/assets/rain/window.mp4",
  "/assets/music/losers-loss.webm",
  "/assets/music/losers-love.webm",
  "/assets/music/losers-wish.webm",
  "/assets/music/why-did-the-chicken-cross-the-road.webm",
  "/assets/music/winners-return.webm",
]);
const MAX_MEDIA_BYTES = 4 * 1024 * 1024;

function matchesIfRange(value, headers) {
  if (value === null) return true;
  if (value.startsWith('"')) return value === headers.get("etag");
  return !value.startsWith("W/") && value === headers.get("last-modified");
}

async function serveMedia(request, assets) {
  const source = new Request(request);
  source.headers.delete("range");
  source.headers.delete("if-range");
  source.headers.set("accept-encoding", "identity");
  const asset = await assets.fetch(source);
  if (asset.status !== 200 || asset.headers.has("content-encoding")) return asset;

  const headers = new Headers(asset.headers);
  headers.set("accept-ranges", "bytes");
  // Ignore unsupported units, malformed syntax and multipart ranges.
  const range = /^bytes=(\d*)-(\d*)$/i.exec(request.headers.get("range") || "");
  if (request.method !== "GET" || !range || (!range[1] && !range[2]) ||
      !matchesIfRange(request.headers.get("if-range"), headers)) {
    return new Response(asset.body, { headers });
  }

  // The binding may omit Content-Length. Bound the read in either case, even
  // if someone later replaces a file with a much larger file.
  const length = Number(headers.get("content-length"));
  if (!Number.isSafeInteger(length) || length < 0 || length > MAX_MEDIA_BYTES) return asset;
  const [, first, last] = range;
  // With a known size, a small prefix probe need not copy the entire file.
  const limit = length && first && last ? Math.min(length, Number(last) + 1) : length || MAX_MEDIA_BYTES;
  const bytes = new Uint8Array(limit);
  let size = 0;
  for await (const chunk of asset.body || []) {
    if (length && size + chunk.length >= limit) {
      bytes.set(chunk.subarray(0, limit - size), size);
      size = length;
      break;
    }
    if (size + chunk.length > MAX_MEDIA_BYTES) return new Response(null, { status: 502 });
    bytes.set(chunk, size);
    size += chunk.length;
  }

  const start = first ? Number(first) : Math.max(size - Number(last), 0);
  const end = first && last ? Math.min(Number(last), size - 1) : size - 1;
  if (start > end) {
    headers.set("content-range", `bytes */${size}`);
    headers.set("content-length", "0");
    return new Response(null, { status: 416, headers });
  }
  headers.set("content-range", `bytes ${start}-${end}/${size}`);
  headers.set("content-length", String(end - start + 1));
  return new Response(bytes.subarray(start, end + 1), { status: 206, headers });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.protocol === "http:" && url.hostname !== "localhost" && url.hostname !== "127.0.0.1") {
      url.protocol = "https:";
      return Response.redirect(url.toString(), 301);
    }
    if ((request.method === "GET" || request.method === "HEAD") && MEDIA.has(url.pathname)) {
      return serveMedia(request, env.ASSETS);
    }
    const res = await env.ASSETS.fetch(new URL("/404.html", request.url));
    return new Response(res.body, {
      status: 404,
      headers: SECURITY_HEADERS,
    });
  },
};
