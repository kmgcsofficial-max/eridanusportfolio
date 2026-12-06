import { meta } from '../../shared/seo.js';
export const escapeHtml = s => String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));

export function renderHead(template, content, path, siteUrl) {
  const m = meta(content, path), url = siteUrl + path;
  const jsonLd = JSON.stringify({ '@context':'https://schema.org','@type':'Organization', name:'Eridanus Technology', url: siteUrl }).replace(/</g,'\\u003c');
  const tags = `<title>${escapeHtml(m.title)}</title>
<meta name="description" content="${escapeHtml(m.description)}">
${m.found ? `<link rel="canonical" href="${escapeHtml(url)}">` : '<meta name="robots" content="noindex">'}
<meta property="og:type" content="website">
<meta property="og:title" content="${escapeHtml(m.title)}">
<meta property="og:description" content="${escapeHtml(m.description)}">
<meta property="og:url" content="${escapeHtml(url)}">
<meta property="og:image" content="${escapeHtml(siteUrl)}/og.png">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${jsonLd}</script>`;
  return { status: m.found ? 200 : 404, html: template.replace(/<!--head-->[\s\S]*<!--\/head-->/, () => tags) };
}
