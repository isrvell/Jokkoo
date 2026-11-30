// Link previews for WhatsApp, Facebook, X, LinkedIn, Telegram...
//
// Jokkoo is a single-page app: every URL serves the same index.html, so a
// link preview would always show the generic site title. vercel.json sends
// requests from link-preview bots (and only those) for /people/:id,
// /jobs/:id, /projects/:id and /services/:id here. This function looks the item up in
// Supabase with the public (anon) key and returns a small HTML page with the
// right Open Graph tags. People still get the normal app.
//
// Uses the same VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY variables as the
// app, which Vercel also passes to functions at runtime.

const SITE_NAME = 'Jokkoo';
const DEFAULT_TITLE = 'Jokkoo — Talents, créateurs et clients au Bénin';
const DEFAULT_DESCRIPTION = 'Jokkoo met en relation clients, producteurs et influenceurs au Bénin.';

const TYPE_LABEL = { producer: 'Producteur', influencer: 'Influenceur', client: 'Client' };
const UNIT_LABEL = { project: '/ projet', hour: '/ heure', day: '/ jour', post: '/ publication', month: '/ mois' };

const escapeHtml = s => String(s ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const clip = (s, n) => {
  const text = String(s ?? '').replace(/\s+/g, ' ').trim();
  return text.length > n ? `${text.slice(0, n - 1).trimEnd()}…` : text;
};

const fcfa = n => `${new Intl.NumberFormat('fr-FR').format(n).replace(/\s/g, ' ')} FCFA`;

function priceText(p) {
  const min = p.price_min ?? null;
  const max = p.price_max ?? null;
  if (min === null && max === null) return '';
  const unit = UNIT_LABEL[p.price_unit] || UNIT_LABEL.project;
  if (min !== null && max !== null) return min === max ? `${fcfa(min)} ${unit}` : `${fcfa(min).replace(' FCFA', '')} – ${fcfa(max)} ${unit}`;
  if (min !== null) return `À partir de ${fcfa(min)} ${unit}`;
  return `Jusqu'à ${fcfa(max)} ${unit}`;
}

const isHttpUrl = s => typeof s === 'string' && /^https?:\/\//i.test(s);

async function fetchOne(table, id, select) {
  const base = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;
  if (!base || !key) return null;
  const url = `${base}/rest/v1/${table}?id=eq.${encodeURIComponent(id)}&select=${encodeURIComponent(select)}&limit=1`;
  const res = await fetch(url, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
    signal: AbortSignal.timeout(4000),
  });
  if (!res.ok) return null;
  const rows = await res.json();
  return rows?.[0] ?? null;
}

async function previewFor(type, id, origin) {
  const fallbackImage = `${origin}/og-default.png`;

  if (type === 'profile' && /^[0-9a-f-]{36}$/i.test(id)) {
    const p = await fetchOne('profiles', id, 'id,name,role,type,bio,location,avatar_url,price_min,price_max,price_unit');
    if (!p) return null;
    const name = p.name || 'Profil Jokkoo';
    const parts = [p.role, TYPE_LABEL[p.type], p.location].filter(Boolean);
    const price = p.type !== 'client' ? priceText(p) : '';
    return {
      title: `${name}${parts.length ? ` · ${parts.join(' · ')}` : ''}`,
      description: clip([price, p.bio].filter(Boolean).join(' — ') || `Découvrez ${name} sur Jokkoo et envoyez-lui un message.`, 200),
      image: isHttpUrl(p.avatar_url)
        ? p.avatar_url
        : `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=0a7a4b&color=fff&size=512&format=png`,
      imageIsSquare: true,
      path: `/people/${p.id}`,
      ogType: 'profile',
    };
  }

  if (type === 'job' && /^\d+$/.test(id)) {
    const j = await fetchOne('jobs', id, 'id,title,description,budget,timeline,category');
    if (!j) return null;
    const facts = [j.budget && `Budget : ${j.budget}`, j.timeline && `Délai : ${j.timeline}`].filter(Boolean).join(' · ');
    return {
      title: `${j.title} · Mission sur Jokkoo`,
      description: clip([facts, j.description].filter(Boolean).join(' — ') || 'Une mission à pourvoir sur Jokkoo.', 200),
      image: fallbackImage,
      path: `/jobs/${j.id}`,
      ogType: 'article',
    };
  }

  if (type === 'project' && /^\d+$/.test(id)) {
    const pr = await fetchOne('projects', id, 'id,title,description,images,creator:profiles!projects_creator_id_fkey(name)');
    if (!pr) return null;
    const by = pr.creator?.name ? ` par ${pr.creator.name}` : '';
    return {
      title: `${pr.title}${by}`,
      description: clip(pr.description || 'Un projet publié sur Jokkoo.', 200),
      image: isHttpUrl(pr.images?.[0]) ? pr.images[0] : fallbackImage,
      path: `/projects/${pr.id}`,
      ogType: 'article',
    };
  }

  if (type === 'service' && /^\d+$/.test(id)) {
    const sv = await fetchOne('services', id, 'id,title,description,price,price_unit,cover_url,talent:profiles!services_talent_id_fkey(name)');
    if (!sv) return null;
    const by = sv.talent?.name ? ` par ${sv.talent.name}` : '';
    const price = `À partir de ${fcfa(sv.price)} ${UNIT_LABEL[sv.price_unit] || UNIT_LABEL.project}`;
    return {
      title: `${sv.title}${by}`,
      description: clip([price, sv.description].filter(Boolean).join(' — '), 200),
      image: isHttpUrl(sv.cover_url) ? sv.cover_url : fallbackImage,
      path: `/services/${sv.id}`,
      ogType: 'article',
    };
  }

  return null;
}

function render(preview, origin) {
  const title = preview?.title || DEFAULT_TITLE;
  const description = preview?.description || DEFAULT_DESCRIPTION;
  const image = preview?.image || `${origin}/og-default.png`;
  const url = `${origin}${preview?.path || '/'}`;
  const size = preview?.imageIsSquare
    ? ''
    : '\n    <meta property="og:image:width" content="1200" />\n    <meta property="og:image:height" content="630" />';
  return `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="UTF-8" />
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    <link rel="canonical" href="${escapeHtml(url)}" />
    <meta property="og:site_name" content="${SITE_NAME}" />
    <meta property="og:locale" content="fr_FR" />
    <meta property="og:type" content="${preview?.ogType || 'website'}" />
    <meta property="og:url" content="${escapeHtml(url)}" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:image" content="${escapeHtml(image)}" />${size}
    <meta name="twitter:card" content="${preview?.imageIsSquare ? 'summary' : 'summary_large_image'}" />
    <meta name="twitter:title" content="${escapeHtml(title)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <meta name="twitter:image" content="${escapeHtml(image)}" />
  </head>
  <body>
    <h1>${escapeHtml(title)}</h1>
    <p>${escapeHtml(description)}</p>
    <p><a href="${escapeHtml(url)}">${escapeHtml(url)}</a></p>
  </body>
</html>`;
}

export default async function handler(req, res) {
  const proto = req.headers['x-forwarded-proto'] || 'https';
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const origin = `${proto}://${host}`;
  const { type = '', id = '' } = req.query || {};

  let preview = null;
  try {
    preview = await previewFor(String(type), String(id), origin);
  } catch (err) {
    console.error('share preview failed', err);
  }

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  // Cache at Vercel's edge for 10 minutes, then refresh in the background.
  res.setHeader('Cache-Control', 'public, s-maxage=600, stale-while-revalidate=86400');
  // Unknown ids still get the generic Jokkoo preview rather than none.
  res.status(200).send(render(preview, origin));
}
