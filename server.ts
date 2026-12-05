import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import { decodeBattleFromUrlParam, decodeStatsFromUrlParam } from './src/lib/aiParser';
import { computeBattleReport } from './src/lib/battleEngine';
import {
  buildBattleOgSvg,
  buildDefaultOgSvg,
  buildWrappedOgSvg,
  escapeXml,
  renderSvgToPngBuffer,
} from './src/server/ogRenderer';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

function getSafeRequestOrigin(req: express.Request): { origin: string; hostLabel: string } {
  const proto = req.get('x-forwarded-proto')?.split(',')[0]?.trim() || req.protocol || 'https';
  const rawHost = req.get('x-forwarded-host')?.split(',')[0]?.trim() || req.get('host') || 'ai-wrapped.vercel.app';
  const host = rawHost.replace(/[^a-zA-Z0-9.:-]/g, '');
  const hostLabel =
    !host || host.startsWith('localhost') || host.startsWith('127.0.0.1') || host.length > 36
      ? 'ai-wrapped.vercel.app'
      : host;
  return { origin: `${proto === 'http' ? 'http' : 'https'}://${host}`, hostLabel };
}

function injectDynamicOgMeta(html: string, req: express.Request): string {
  const { origin } = getSafeRequestOrigin(req);
  const dParam = typeof req.query.d === 'string' ? req.query.d : '';
  const bParam = typeof req.query.b === 'string' ? req.query.b : '';

  let title = 'AI Wrapped 2026 — Your Year in Gemini, Claude, ChatGPT & More';
  let description =
    'Unwrap your 2026 in AI across Gemini, Claude, ChatGPT, Cursor, Perplexity, DeepSeek & Grok — 100% locally in your browser.';
  let imageUrl = `${origin}/api/og`;

  if (bParam) {
    const battle = decodeBattleFromUrlParam(bParam);
    if (battle) {
      const report = computeBattleReport(battle.left, battle.right);
      title = `${battle.left.handle} vs ${battle.right.handle} — 2026 AI Showdown`;
      description = `${report.compatibilityScore}% Vibe Match (${report.compatibilityTitle}). Verdict: ${report.verdictHeadline}.`;
      imageUrl = `${origin}/api/og?b=${encodeURIComponent(bParam)}`;
    }
  } else if (dParam) {
    const stats = decodeStatsFromUrlParam(dParam);
    if (stats && typeof stats.totalPrompts === 'number') {
      const topAi = stats.providerBreakdown?.[0]?.label || 'AI';
      title = `${stats.handle}'s 2026 AI Wrapped — ${stats.totalPrompts.toLocaleString('en-US')} Prompts`;
      description = `${stats.percentileBadge} power user · ${stats.longestStreak}-day streak · Top AI: ${topAi} · Archetype: ${stats.archetype}. Open to compare stats VS them.`;
      imageUrl = `${origin}/api/og?d=${encodeURIComponent(dParam)}`;
    }
  }

  const safeTitle = escapeXml(title);
  const safeDesc = escapeXml(description);
  const safeImg = escapeXml(imageUrl);

  let out = html
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="description" content="${safeDesc}" />`
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:description" content="${safeDesc}" />`
    );

  const ogImageTags = `
    <meta property="og:image" content="${safeImg}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:image" content="${safeImg}" />
  </head>`;

  out = out.replace(/<\/head>/i, ogImageTags);
  return out;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  // 1. Dynamic 1200x630 OG PNG endpoint (?d=... or ?b=...)
  app.get('/api/og', (req, res) => {
    try {
      const { hostLabel } = getSafeRequestOrigin(req);
      const dParam = typeof req.query.d === 'string' ? req.query.d : '';
      const bParam = typeof req.query.b === 'string' ? req.query.b : '';

      let svg = buildDefaultOgSvg(hostLabel);

      if (bParam) {
        const battle = decodeBattleFromUrlParam(bParam);
        if (battle) {
          svg = buildBattleOgSvg(battle.left, battle.right, hostLabel);
        }
      } else if (dParam) {
        const stats = decodeStatsFromUrlParam(dParam);
        if (stats && typeof stats.totalPrompts === 'number') {
          svg = buildWrappedOgSvg(stats, hostLabel);
        }
      }

      const png = renderSvgToPngBuffer(svg);
      res.setHeader('Content-Type', 'image/png');
      res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=86400');
      res.send(png);
    } catch {
      res.status(500).json({ error: 'Unable to render OG image' });
    }
  });

  // 2. Vite middleware in dev, static dist/ in production — both inject dynamic OG meta tags
  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.use(async (req, res, next) => {
      if (req.originalUrl.startsWith('/api/')) {
        next();
        return;
      }
      try {
        const indexPath = path.resolve(process.cwd(), 'index.html');
        let html = fs.readFileSync(indexPath, 'utf8');
        html = await vite.transformIndexHtml(req.originalUrl, html);
        html = injectDynamicOgMeta(html, req);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir, { index: false }));

    app.use((req, res) => {
      const indexPath = path.resolve(distDir, 'index.html');
      const html = fs.readFileSync(indexPath, 'utf8');
      res.status(200).set({ 'Content-Type': 'text/html' }).end(injectDynamicOgMeta(html, req));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AI Wrapped 2026 server running on http://localhost:${PORT}`);
  });
}

void startServer();
