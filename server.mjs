import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = fs.existsSync(path.join(__dirname, 'public-web', 'index.html'))
  ? path.join(__dirname, 'public-web')
  : path.join(__dirname, 'dist');

const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const STATE_TTL_MS = 10 * 60 * 1000;
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;
const pendingStates = new Map();

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.apk': 'application/vnd.android.package-archive',
};

function pruneExpiredStates() {
  const now = Date.now();
  for (const [key, value] of pendingStates.entries()) {
    if (now - value.createdAt > STATE_TTL_MS) {
      pendingStates.delete(key);
    }
  }
}

function getBaseUrl(req) {
  const forwardedHost = String(req?.headers?.['x-forwarded-host'] || req?.headers?.host || '')
    .split(',')[0]
    .trim();
  if (forwardedHost && !forwardedHost.startsWith('localhost') && !forwardedHost.startsWith('127.0.0.1')) {
    const proto = String(req?.headers?.['x-forwarded-proto'] || 'https')
      .split(',')[0]
      .trim() || 'https';
    return `${proto}://${forwardedHost}`;
  }
  const appUrl = (process.env.APP_URL || '').trim().replace(/\/+$/, '');
  if (appUrl) return appUrl;
  const port = Number(process.env.DEFAULT_APP_PORT || 3000);
  return `http://localhost:${port}`;
}

function getDiscordCallbackUrl(req) {
  return `${getBaseUrl(req)}/auth/discord/callback`;
}

function getDiscordOAuthConfig(req) {
  const clientId = (process.env.DISCORD_CLIENT_ID || '').trim();
  const clientSecret = (process.env.DISCORD_CLIENT_SECRET || '').trim();
  return {
    clientId,
    clientSecret,
    configured: Boolean(clientId && clientSecret),
    callbackUrl: getDiscordCallbackUrl(req),
  };
}

function signSessionToken(payload) {
  const body = {
    ...payload,
    iat: Date.now(),
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(body), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifySessionToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!parsed || typeof parsed.exp !== 'number' || Date.now() > parsed.exp) {
      return null;
    }
    if (parsed.verified !== true) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(data));
}

function escapeHtmlText(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sendPopupResultHtml(res, messagePayload, humanText, deepLinkUrl = '') {
  const serialized = JSON.stringify(messagePayload).replace(/</g, '\\u003c');
  const safeDeepLink = deepLinkUrl ? escapeHtmlText(deepLinkUrl) : '';
  const redirectScript = deepLinkUrl
    ? `window.location.href = ${JSON.stringify(deepLinkUrl).replace(/</g, '\\u003c')};`
    : `
      if (window.opener) {
        window.opener.postMessage(${serialized}, window.location.origin);
        window.close();
      } else {
        window.location.href = '/';
      }
    `;

  res.writeHead(200, {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Grid · Discord Verification</title>
    <style>
      body { margin:0; font-family: system-ui, -apple-system, sans-serif; background:#1b1c21; color:#fff; display:flex; align-items:center; justify-content:center; min-height:100vh; padding:24px; text-align:center; }
      .card { max-width:420px; background:#14151B; border:1px solid #3a3c45; border-radius:16px; padding:24px; }
      .btn { display:inline-block; margin-top:14px; padding:10px 18px; border-radius:10px; background:#5b6cf2; color:#fff; text-decoration:none; font-weight:600; font-size:14px; }
      p { color:#9ca3af; font-size:14px; line-height:1.5; }
    </style>
  </head>
  <body>
    <div class="card">
      <h2>Grid</h2>
      <p>${escapeHtmlText(humanText)}</p>
      ${safeDeepLink ? `<a class="btn" href="${safeDeepLink}">Return to Grid</a>` : ''}
    </div>
    <script>${redirectScript}</script>
  </body>
</html>`);
}

async function handleDiscordCallback(req, res, searchParams) {
  const config = getDiscordOAuthConfig(req);
  const code = searchParams.get('code') || '';
  const state = searchParams.get('state') || '';
  const oauthError = searchParams.get('error') || '';

  pruneExpiredStates();
  const stateEntry = state ? pendingStates.get(state) : null;
  if (state) pendingStates.delete(state);

  const isAndroid = stateEntry?.platform === 'android';

  if (oauthError) {
    const errPayload = {
      type: 'DISCORD_OAUTH_ERROR',
      code: 'ACCESS_DENIED',
      message: 'Authorization was cancelled in the official Discord app.',
    };
    const deepLink = isAndroid
      ? `grid://discord-verified?${new URLSearchParams({ verified: 'false', error: 'ACCESS_DENIED' })}`
      : '';
    return sendPopupResultHtml(res, errPayload, errPayload.message, deepLink);
  }

  if (!config.configured || !code || !stateEntry) {
    const errPayload = {
      type: 'DISCORD_OAUTH_ERROR',
      code: 'INVALID_STATE',
      message: 'Verification session expired or invalid. Please try again.',
    };
    const deepLink = isAndroid
      ? `grid://discord-verified?${new URLSearchParams({ verified: 'false', error: 'INVALID_STATE' })}`
      : '';
    return sendPopupResultHtml(res, errPayload, errPayload.message, deepLink);
  }

  try {
    const tokenRes = await fetch('https://discord.com/api/v10/oauth2/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: config.clientId,
        client_secret: config.clientSecret,
        grant_type: 'authorization_code',
        code,
        redirect_uri: config.callbackUrl,
      }),
    });

    if (!tokenRes.ok) {
      const errPayload = {
        type: 'DISCORD_OAUTH_ERROR',
        code: 'TOKEN_EXCHANGE_FAILED',
        message: 'Could not validate authorization code with official Discord.',
      };
      const deepLink = isAndroid
        ? `grid://discord-verified?${new URLSearchParams({ verified: 'false', error: 'TOKEN_EXCHANGE_FAILED' })}`
        : '';
      return sendPopupResultHtml(res, errPayload, errPayload.message, deepLink);
    }

    const tokenJson = await tokenRes.json();
    const userRes = await fetch('https://discord.com/api/v10/users/@me', {
      headers: { Authorization: `Bearer ${tokenJson.access_token}` },
    });

    if (!userRes.ok) {
      const errPayload = {
        type: 'DISCORD_OAUTH_ERROR',
        code: 'USER_FETCH_FAILED',
        message: 'Could not fetch your official Discord profile.',
      };
      const deepLink = isAndroid
        ? `grid://discord-verified?${new URLSearchParams({ verified: 'false', error: 'USER_FETCH_FAILED' })}`
        : '';
      return sendPopupResultHtml(res, errPayload, errPayload.message, deepLink);
    }

    const discordUser = await userRes.json();
    const handle = `@${discordUser.username}`;

    if (discordUser.verified !== true) {
      const errPayload = {
        type: 'DISCORD_OAUTH_ERROR',
        code: 'DISCORD_NOT_VERIFIED',
        username: handle,
        message: `Account ${handle} is not verified in the official Discord app. Verify your account in Discord before entering Grid.`,
      };
      const deepLink = isAndroid
        ? `grid://discord-verified?${new URLSearchParams({ verified: 'false', error: 'DISCORD_NOT_VERIFIED', username: handle })}`
        : '';
      return sendPopupResultHtml(res, errPayload, errPayload.message, deepLink);
    }

    if (stateEntry.expectedUsername) {
      const expectedClean = stateEntry.expectedUsername.trim().replace(/^@+/, '').toLowerCase();
      const actualClean = String(discordUser.username || '').toLowerCase();
      if (expectedClean && expectedClean !== actualClean) {
        const errPayload = {
          type: 'DISCORD_OAUTH_ERROR',
          code: 'USERNAME_MISMATCH',
          username: handle,
          message: `Verified account (${handle}) does not match @${expectedClean}.`,
        };
        const deepLink = isAndroid
          ? `grid://discord-verified?${new URLSearchParams({ verified: 'false', error: 'USERNAME_MISMATCH', username: handle })}`
          : '';
        return sendPopupResultHtml(res, errPayload, errPayload.message, deepLink);
      }
    }

    if (stateEntry.expectedContact) {
      const contactClean = stateEntry.expectedContact.trim().toLowerCase();
      const emailClean = String(discordUser.email || '').trim().toLowerCase();
      const idClean = String(discordUser.id || '').trim();
      if (contactClean && contactClean !== emailClean && contactClean !== idClean) {
        const errPayload = {
          type: 'DISCORD_OAUTH_ERROR',
          code: 'CONTACT_MISMATCH',
          username: handle,
          message: `Verified Discord email/ID does not match the entered Email or Discord ID.`,
        };
        const deepLink = isAndroid
          ? `grid://discord-verified?${new URLSearchParams({ verified: 'false', error: 'CONTACT_MISMATCH', username: handle })}`
          : '';
        return sendPopupResultHtml(res, errPayload, errPayload.message, deepLink);
      }
    }

    const avatarUrl = discordUser.avatar
      ? `https://cdn.discordapp.com/avatars/${discordUser.id}/${discordUser.avatar}.png`
      : '';
    const verifiedUser = {
      id: String(discordUser.id),
      username: handle,
      globalName: discordUser.global_name || discordUser.username,
      email: discordUser.email || '',
      avatarUrl,
      verified: true,
    };
    const sessionToken = signSessionToken(verifiedUser);
    const successPayload = {
      type: 'DISCORD_OAUTH_SUCCESS',
      user: verifiedUser,
      token: sessionToken,
    };
    const deepLink = isAndroid
      ? `grid://discord-verified?${new URLSearchParams({
          verified: 'true',
          username: verifiedUser.username,
          email: verifiedUser.email,
          discordId: verifiedUser.id,
          token: sessionToken,
        })}`
      : '';
    return sendPopupResultHtml(
      res,
      successPayload,
      `Account ${handle} verified in official Discord. Returning to Grid...`,
      deepLink,
    );
  } catch {
    const errPayload = {
      type: 'DISCORD_OAUTH_ERROR',
      code: 'NETWORK_ERROR',
      message: 'Connection error while verifying your account with Discord.',
    };
    const deepLink = isAndroid
      ? `grid://discord-verified?${new URLSearchParams({ verified: 'false', error: 'NETWORK_ERROR' })}`
      : '';
    return sendPopupResultHtml(res, errPayload, errPayload.message, deepLink);
  }
}

function createRequestHandler() {
  return (req, res) => {
    let reqUrl;
    try {
      reqUrl = new URL(req.url || '/', 'http://localhost');
    } catch {
      return sendJson(res, 400, { error: 'BAD_REQUEST' });
    }
    const urlPath = reqUrl.pathname;

    if (urlPath === '/healthz' || urlPath === '/_health' || urlPath === '/_ah/health') {
      return sendJson(res, 200, { ok: true });
    }

    if (urlPath === '/api/auth/discord/status' && req.method === 'GET') {
      const cfg = getDiscordOAuthConfig(req);
      return sendJson(res, 200, {
        configured: cfg.configured,
        callbackUrl: cfg.callbackUrl,
      });
    }

    if (urlPath === '/api/auth/discord/url' && req.method === 'GET') {
      const cfg = getDiscordOAuthConfig(req);
      if (!cfg.configured) {
        return sendJson(res, 503, {
          error: 'OAUTH_NOT_CONFIGURED',
          callbackUrl: cfg.callbackUrl,
          message: 'Configure DISCORD_CLIENT_ID and DISCORD_CLIENT_SECRET on the server to verify official Discord accounts.',
        });
      }
      pruneExpiredStates();
      const state = crypto.randomBytes(24).toString('hex');
      const platform = reqUrl.searchParams.get('platform') === 'android' ? 'android' : 'web';
      const expectedUsername = (reqUrl.searchParams.get('expectedUsername') || '').slice(0, 64);
      const expectedContact = (reqUrl.searchParams.get('expectedContact') || '').slice(0, 128);
      pendingStates.set(state, {
        createdAt: Date.now(),
        platform,
        expectedUsername,
        expectedContact,
      });

      const params = new URLSearchParams({
        client_id: cfg.clientId,
        redirect_uri: cfg.callbackUrl,
        response_type: 'code',
        scope: 'identify email',
        state,
        prompt: 'consent',
      });
      return sendJson(res, 200, {
        url: `https://discord.com/oauth2/authorize?${params.toString()}`,
      });
    }

    if (urlPath === '/api/auth/discord/verify-session' && req.method === 'GET') {
      const authHeader = req.headers.authorization || '';
      const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
      const verifiedUser = verifySessionToken(token);
      if (!verifiedUser) {
        return sendJson(res, 401, { valid: false, error: 'UNVERIFIED_SESSION' });
      }
      return sendJson(res, 200, {
        valid: true,
        user: {
          id: verifiedUser.id,
          username: verifiedUser.username,
          globalName: verifiedUser.globalName,
          email: verifiedUser.email,
          avatarUrl: verifiedUser.avatarUrl,
          verified: true,
        },
      });
    }

    if ((urlPath === '/auth/discord/callback' || urlPath === '/auth/discord/callback/') && req.method === 'GET') {
      void handleDiscordCallback(req, res, reqUrl.searchParams);
      return;
    }

    const safeRel = path.normalize(urlPath).replace(/^(\.\.[/\\])+/, '').replace(/^[/\\]+/, '');
    let filePath = safeRel ? path.resolve(DIST_DIR, safeRel) : path.join(DIST_DIR, 'index.html');
    if (filePath !== DIST_DIR && !filePath.startsWith(DIST_DIR + path.sep)) {
      filePath = path.join(DIST_DIR, 'index.html');
    }

    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      filePath = path.join(DIST_DIR, 'index.html');
    }

    if (!fs.existsSync(filePath)) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end('<!doctype html><html><body><h1>Grid</h1><p>Server running.</p></body></html>');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=31536000, immutable',
    });
    const stream = fs.createReadStream(filePath);
    stream.on('error', () => {
      if (!res.headersSent) {
        res.writeHead(500);
      }
      res.end();
    });
    stream.pipe(res);
  };
}

const primaryPort = Number(process.env.DEFAULT_APP_PORT || process.env.PORT || 3000);
const PID_FILE = `/tmp/grid-server-${primaryPort}.pid`;

function isPidAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 0 || pid === process.pid) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

async function reclaimStaleServer() {
  try {
    if (!fs.existsSync(PID_FILE)) return;
    const oldPid = Number(fs.readFileSync(PID_FILE, 'utf8').trim());
    if (!isPidAlive(oldPid)) return;
    process.kill(oldPid, 'SIGTERM');
    const deadline = Date.now() + 1500;
    while (Date.now() < deadline && isPidAlive(oldPid)) {
      await new Promise((r) => setTimeout(r, 50));
    }
    if (isPidAlive(oldPid)) {
      try {
        process.kill(oldPid, 'SIGKILL');
      } catch {
        // ignore
      }
      await new Promise((r) => setTimeout(r, 100));
    }
  } catch {
    // ignore stale pid cleanup failure
  }
}

function registerPidFile() {
  try {
    fs.writeFileSync(PID_FILE, String(process.pid), 'utf8');
  } catch {
    // ignore
  }
  const cleanup = () => {
    try {
      if (fs.existsSync(PID_FILE) && fs.readFileSync(PID_FILE, 'utf8').trim() === String(process.pid)) {
        fs.unlinkSync(PID_FILE);
      }
    } catch {
      // ignore
    }
    process.exit(0);
  };
  process.on('SIGTERM', cleanup);
  process.on('SIGINT', cleanup);
}

function listenOnPort(port, { allowBusySkip = false, retries = 3 } = {}) {
  const server = http.createServer(createRequestHandler());
  server.on('error', (err) => {
    if (err && err.code === 'EADDRINUSE') {
      if (allowBusySkip) {
        console.log(`Port ${port} already in use (handled by proxy), skipping.`);
        return;
      }
      if (retries > 0) {
        setTimeout(() => listenOnPort(port, { allowBusySkip, retries: retries - 1 }), 250);
        return;
      }
      console.error(`Primary port ${port} is busy.`);
      process.exit(1);
    }
    console.error(`Server error on port ${port}:`, err);
  });
  server.listen(port, '0.0.0.0', () => {
    console.log(`Grid server listening on http://0.0.0.0:${port} (serving ${DIST_DIR})`);
  });
  return server;
}

await reclaimStaleServer();
registerPidFile();

listenOnPort(primaryPort, { allowBusySkip: false, retries: 5 });

const envPort = Number(process.env.PORT || 0);
if (envPort > 0 && envPort !== primaryPort) {
  listenOnPort(envPort, { allowBusySkip: true, retries: 0 });
}
