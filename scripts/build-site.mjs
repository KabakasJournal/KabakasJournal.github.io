/*
  KABAKA'S JOURNAL - SITE BUILDER
  Production pages are regenerated from the canonical article collection.

  Run with:   npm run build

  Reads:   js/config.js, js/posts/*.js, content/*.html
  Writes:  index.html, about.html, contact.html, privacy.html, disclaimer.html,
           404.html, articles/index.html, articles/<slug>/index.html,
           category/<slug>/index.html, sitemap.xml, js/search-index.js

  Every page is a real, separate HTML file that search engines can read
  without running any JavaScript.
*/
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { POSTS as ALL_POSTS } from '../js/posts/index.js';
import { socialIcons, shareIcons } from './icons.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://kabakasjournal.github.io/';
const ADSENSE_CLIENT = 'ca-pub-6426567753637486';
const ADSENSE_SLOT = '8269854670';
const TODAY = new Date().toISOString().slice(0, 10);

/* ---------- configuration ---------- */
const sandbox = {};
new Function('window', fs.readFileSync(path.join(root, 'js/config.js'), 'utf8'))(sandbox);
const CFG = sandbox.CONFIG || {};
const siteName = CFG.siteName || 'Kabaka’s Journal';
const tagline = CFG.tagline || 'Writing about what I learn, build, and experience.';
const author = CFG.author || 'Kabaka';
const authorRole = CFG.authorRole || 'Writer and educator';
const authorBio = CFG.authorBio || '';
const authorPhoto = CFG.authorPhoto || '';
const aboutParagraphs = Array.isArray(CFG.about) ? CFG.about : [];
const email = CFG.email || '';
const contactEndpoint = CFG.contactEndpoint || '';
const newsletterUrl = CFG.newsletterEndpoint || '';
const socials = Array.isArray(CFG.social) ? CFG.social : [];

/* ---------- helpers ---------- */
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clean = v => String(v ?? '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
const slugify = v => String(v ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const isDate = v => /^\d{4}-\d{2}-\d{2}$/.test(v || '');
const fmtDate = d => isDate(d)
  ? new Date(`${d}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
  : '';
const pre = depth => '../'.repeat(depth);
const write = (rel, text) => {
  const file = path.join(root, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  // Keep generated HTML and XML clean and deterministic.
  const output = String(text).replace(/[ \\t]+$/gm, '').replace(/\\n{3,}/g, '\\n\\n');
  fs.writeFileSync(file, output, 'utf8');
};
const fragment = name => {
  const raw = fs.readFileSync(path.join(root, 'content', name), 'utf8');
  const updated = (raw.match(/<!--\s*updated:\s*([^>]*?)\s*-->/) || [])[1] || '';
  return { html: raw.replace(/<!--[\s\S]*?-->\s*/, '').trim(), updated };
};

/* ---------- categories ---------- */
const CATEGORIES = [
  { name: 'Education', desc: 'Study guides and simplified explanations that help students learn and teachers explain.' },
  { name: 'Lifestyle', desc: 'Reflections on routines, focus and building a calm, sustainable way of creating and living.' },
  { name: 'Nursing', desc: 'Practical writing on nursing practice, patient communication, council examination preparation and professional growth.' },
  { name: 'Research', desc: 'Research methods, finding reliable information and thinking with evidence.' },
  { name: 'Technology', desc: 'Software, web development and digital tools explained in plain language.' },
  { name: 'Writing', desc: 'The craft of writing: starting, finishing and sharing ideas through articles and books.' }
].map(c => ({ ...c, slug: slugify(c.name), image: `images/${slugify(c.name)}.jpg` }));

/* ---------- posts ---------- */
// js/posts/index.js is the single publication gate: it includes every record
// except records explicitly marked published:false, validates unique slugs,
// and sorts newest first. Do not apply a second, stricter filter here.
const POSTS = ALL_POSTS;

const buildSlugs = new Set();
for (const p of POSTS) {
  if (!/^[a-z0-9-]+$/.test(String(p.slug || ''))) throw new Error(`Invalid article slug: ${p.slug}`);
  if (buildSlugs.has(p.slug)) throw new Error(`Duplicate published article slug: ${p.slug}`);
  buildSlugs.add(p.slug);
  if (!clean(p.title)) throw new Error(`Missing article title: ${p.slug}`);
  if (!CATEGORIES.some(c => c.name === p.category)) throw new Error(`Unknown category "${p.category}" in ${p.slug}`);
  if (!String(p.content || '').trim()) throw new Error(`Missing article content: ${p.slug}`);
}
const catOf = name => CATEGORIES.find(c => c.name === name);
const postsIn = name => POSTS.filter(p => p.category === name);
const activeCategories = CATEGORIES.filter(c => postsIn(c.name).length > 0);
const imageOf = p => (p.image && fs.existsSync(path.join(root, p.image))) ? p.image : catOf(p.category).image;
const wordCount = p => clean(p.content).split(' ').filter(Boolean).length;

/* ---------- shared page pieces ---------- */
function card(p, depth) {
  const x = pre(depth);
  const d = fmtDate(p.date);
  return `<a class="card" href="${x}articles/${p.slug}/">
      <div class="cover"><img src="${x}${esc(imageOf(p))}" alt="${esc(clean(p.title))}" loading="lazy"></div>
      <div class="body">
        <span class="cat"><i></i>${esc(p.category)}</span>
        <h3>${esc(clean(p.title))}</h3>
        <p>${esc(clean(p.excerpt))}</p>
        <span class="foot">${d ? `<time datetime="${esc(p.date)}">${d}</time> &middot; ` : ''}${Math.max(1, Number(p.readTime) || 1)} min read</span>
      </div>
    </a>`;
}

function header(depth, active) {
  const x = pre(depth);
  const link = (href, label, key) =>
    `<a href="${x}${href}"${active === key ? ' class="active" aria-current="page"' : ''}>${label}</a>`;
  return `<div class="progress" id="progress"></div>
<header class="site-header" id="top">
  <div class="wrap bar">
    <a href="${x}" class="brand"><span class="brand-mark" aria-hidden="true">&#9998;</span>${esc(siteName)}</a>
    <nav class="nav" id="nav" aria-label="Main">
      ${link('', 'Home', 'home')}
      ${link('articles/', 'Articles', 'articles')}
      ${link('about.html', 'About', 'about')}
      ${link('contact.html', 'Contact', 'contact')}
    </nav>
    <div class="tools">
      ${newsletterUrl ? `<a href="${esc(newsletterUrl)}" class="header-follow-btn" target="_blank" rel="noopener noreferrer">Follow My Blog</a>` : ''}
      <button class="icon-btn" id="searchToggle" type="button" aria-label="Search articles" aria-expanded="false">&#128269;</button>
      <button class="icon-btn" id="themeToggle" type="button" aria-label="Switch light or dark mode">&#9680;</button>
      <button class="icon-btn menu-btn" id="menuToggle" type="button" aria-label="Open menu" aria-expanded="false">&#9776;</button>
    </div>
  </div>
  <div class="wrap search-row" id="searchRow" hidden>
    <input type="search" id="searchInput" placeholder="Search articles, topics or tags" aria-label="Search articles" autocomplete="off">
    <div class="search-results" id="searchResults" aria-live="polite"></div>
  </div>
</header>`;
}

function socialBlock() {
  const links = socials.map(s => {
    const icon = String(s.icon || '').toLowerCase();
    return `<a class="social-link social-${esc(icon)}" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" aria-label="Visit ${esc(s.name)} profile" title="${esc(s.name)}"><span class="social-icon">${socialIcons[icon] || ''}</span><span class="social-name">${esc(s.name)}</span><span class="social-arrow" aria-hidden="true">&#8599;</span></a>`;
  }).join('\n');
  return `<div class="socials">
        <div class="follow-me-heading">Follow Me</div>
        <div class="social-links">${links}</div>
        ${newsletterUrl ? `<a class="follow-blog-btn" href="${esc(newsletterUrl)}" target="_blank" rel="noopener noreferrer">Subscribe to ${esc(siteName)} <span aria-hidden="true">&rarr;</span></a>` : ''}
      </div>`;
}

function footer(depth) {
  const x = pre(depth);
  const cats = activeCategories.map(c => `<li><a href="${x}category/${c.slug}/">${esc(c.name)}</a></li>`).join('');
  return `<footer class="site-footer">
  <div class="wrap foot-grid">
    <div class="foot-brand">
      <strong>${esc(siteName)}</strong>
      <p>${esc(tagline)}</p>
    </div>
    <nav aria-label="Topics">
      <p class="foot-title">Topics</p>
      <ul class="foot-list">${cats}</ul>
    </nav>
    <nav aria-label="Site pages">
      <p class="foot-title">The journal</p>
      <ul class="foot-list">
        <li><a href="${x}">Home</a></li>
        <li><a href="${x}articles/">All articles</a></li>
        <li><a href="${x}about.html">About</a></li>
        <li><a href="${x}contact.html">Contact</a></li>
        <li><a href="${x}privacy.html">Privacy Policy</a></li>
        <li><a href="${x}disclaimer.html">Disclaimer</a></li>
      </ul>
    </nav>
    ${socialBlock()}
  </div>
  <p class="copy">&copy; ${new Date().getFullYear()} ${esc(author)}. All rights reserved.</p>
</footer>`;
}

const adUnit = `<div class="ad-unit" style="margin:2rem auto;max-width:1000px;min-height:100px;text-align:center"><ins class="adsbygoogle" style="display:block" data-ad-client="${ADSENSE_CLIENT}" data-ad-slot="${ADSENSE_SLOT}" data-ad-format="auto" data-full-width-responsive="true"></ins></div><script>(adsbygoogle = window.adsbygoogle || []).push({});</script>`;

/*
  page() wraps a body in the full HTML document.
  ads:true  -> AdSense loader in <head> and one ad unit above the footer.
  Only the homepage and article pages carry ads. About, Contact, category,
  archive, legal and error pages never do.
*/
function page({ title, description, canonical, depth = 0, active = '', robots = 'index,follow,max-image-preview:large',
  ogType = 'website', ogImage, jsonld = [], body, ads = false, twitterCard = 'summary_large_image' }) {
  const x = pre(depth);
  const image = ogImage || `${SITE}images/kabaka.jpg`;
  const ld = jsonld.map(o => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n');
  return `<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
${ads ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}" crossorigin="anonymous"></script>\n` : ''}<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="author" content="${esc(author)}">
<meta name="robots" content="${robots}">
<link rel="canonical" href="${esc(canonical)}">
<meta name="theme-color" content="#102b45">
<meta property="og:type" content="${ogType}">
<meta property="og:site_name" content="${esc(siteName)}">
<meta property="og:title" content="${esc(title.replace(/ \| .*$/, ''))}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:image" content="${esc(image)}">
<meta name="twitter:card" content="${twitterCard}">
<meta name="twitter:title" content="${esc(title.replace(/ \| .*$/, ''))}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${esc(image)}">
<script>try{var t=localStorage.getItem('theme')||(window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.setAttribute('data-theme',t)}catch(e){}</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,600;1,6..72,400&family=Sora:wght@500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${x}css/style.css">
<link rel="icon" type="image/png" sizes="512x512" href="${x}kabakas-journal-favicon.png">
<link rel="icon" type="image/svg+xml" href="${x}favicon.svg">
${ld}
</head>
<body data-root="${x}">
<a class="skip-link" href="#main">Skip to content</a>
${header(depth, active)}
<main id="main" class="wrap" tabindex="-1">
${body}
</main>
${ads ? adUnit + '\n' : ''}${footer(depth)}
<div class="toast" id="toast" role="status" aria-live="polite"></div>
<script src="${x}js/site.js" defer></script>
</body>
</html>
`;
}

const crumbsLd = items => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it[0], item: it[1] }))
});
const avatarHtml = (depth, cls = '') => {
  const x = pre(depth);
  return `<div class="avatar ${cls}"><span>${esc(author.charAt(0).toUpperCase() || 'K')}</span>${authorPhoto ? `<img src="${x}${esc(authorPhoto)}" alt="Photo of ${esc(author)}" onerror="this.remove()">` : ''}</div>`;
};
const authorCard = depth => `<aside class="author-card" aria-label="About the author">
      ${avatarHtml(depth, 'sm')}
      <div>
        <strong>${esc(author)}</strong>
        <span class="role">${esc(authorRole)}</span>
        <p>${esc(authorBio)}</p>
        <a href="${pre(depth)}about.html">Read my full story &rarr;</a>
      </div>
    </aside>`;
const filterPills = (depth, activeSlug) => `<div class="filters" aria-label="Browse by topic">
        <a href="${pre(depth)}articles/"${activeSlug === 'all' ? ' class="active"' : ''}>All</a>
        ${activeCategories.map(c => `<a href="${pre(depth)}category/${c.slug}/"${activeSlug === c.slug ? ' class="active"' : ''}>${esc(c.name)}</a>`).join('\n        ')}
      </div>`;

const urls = [];   // sitemap entries
const sitePerson = { '@type': 'Person', name: author, url: SITE, jobTitle: authorRole };

/* ---------- HOME ---------- */
{
  const latest = POSTS.slice(0, 6);
  const tiles = activeCategories.map(c => {
    const n = postsIn(c.name).length;
    return `<a class="topic" href="category/${c.slug}/" style="--topic-image:url('${imageOf(postsIn(c.name)[0])}')"><strong>${esc(c.name)}</strong><small>${n} article${n === 1 ? '' : 's'}</small></a>`;
  }).join('\n        ');
  const body = `  <section class="home-intro" aria-labelledby="home-intro-title">
    <span class="section-kicker">Welcome to the journal</span>
    <h1 id="home-intro-title">${esc(tagline)}</h1>
    <p>Explore practical lessons and thoughtful articles across nursing, healthcare, education, research, technology, writing and everyday life.</p>
    <div class="home-actions">
      <a class="btn" href="articles/">Browse all articles</a>
      <a class="btn ghost" href="about.html">About the author</a>
    </div>
  </section>

  <section class="discovery" aria-labelledby="topics-title">
    <span class="section-kicker" id="topics-title">Explore the journal</span>
    <div class="topics">
        ${tiles}
    </div>
  </section>

  <section aria-labelledby="latest-articles-title">
    <div class="section-head">
      <div><span class="section-kicker">Fresh perspectives</span><h2 id="latest-articles-title">Latest articles</h2></div>
      <a class="more-link" href="articles/">View all ${POSTS.length} articles &rarr;</a>
    </div>
    <div class="grid">
${latest.map(p => card(p, 0)).join('\n')}
    </div>
  </section>

  <section class="about-teaser" aria-label="About the author">
    ${authorCard(0)}
  </section>`;
  write('index.html', page({
    title: `${siteName} | Nursing, Technology, Writing & Learning`,
    description: 'Practical knowledge and thoughtful articles on nursing, healthcare, education, research, technology, software development, writing and life.',
    canonical: SITE, depth: 0, active: 'home', ads: true,
    jsonld: [{
      '@context': 'https://schema.org', '@type': 'WebSite', name: siteName, url: SITE, description: tagline,
      publisher: sitePerson, inLanguage: 'en'
    }],
    body
  }));
  urls.push({ loc: SITE, lastmod: POSTS[0]?.date || TODAY });
}

/* ---------- ALL ARTICLES ---------- */
{
  const body = `  <div class="page-head">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="../">Home</a> / Articles</nav>
    <h1>All articles</h1>
    <p>Every article in ${esc(siteName)}, newest first. Choose a topic to narrow the list.</p>
    ${filterPills(1, 'all')}
  </div>
  <div class="grid">
${POSTS.map(p => card(p, 1)).join('\n')}
  </div>`;
  write('articles/index.html', page({
    title: `All Articles | ${siteName}`,
    description: `Browse every article on ${siteName}: nursing, healthcare, education, research, technology, writing and life.`,
    canonical: `${SITE}articles/`, depth: 1, active: 'articles',
    jsonld: [crumbsLd([['Home', SITE], ['Articles', `${SITE}articles/`]])],
    body
  }));
  urls.push({ loc: `${SITE}articles/`, lastmod: POSTS[0]?.date || TODAY });
}

/* ---------- CATEGORY PAGES ---------- */
for (const c of activeCategories) {
  const list = postsIn(c.name);
  const indexable = list.length >= 2;   // single-article topics stay out of search results until they grow
  const body = `  <div class="page-head">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="../../">Home</a> / <a href="../../articles/">Articles</a> / ${esc(c.name)}</nav>
    <h1>${esc(c.name)}</h1>
    <p>${esc(c.desc)}</p>
    ${filterPills(2, c.slug)}
  </div>
  <div class="grid">
${list.map(p => card(p, 2)).join('\n')}
  </div>`;
  write(`category/${c.slug}/index.html`, page({
    title: `${c.name} Articles | ${siteName}`,
    description: `${c.desc} ${list.length} article${list.length === 1 ? '' : 's'} so far.`,
    canonical: `${SITE}category/${c.slug}/`, depth: 2, active: 'articles',
    robots: indexable ? 'index,follow,max-image-preview:large' : 'noindex,follow',
    jsonld: [crumbsLd([['Home', SITE], ['Articles', `${SITE}articles/`], [c.name, `${SITE}category/${c.slug}/`]])],
    body
  }));
  if (indexable) urls.push({ loc: `${SITE}category/${c.slug}/`, lastmod: list[0].date });
}

/* ---------- ARTICLES ---------- */
for (const p of POSTS) {
  const canonical = `${SITE}articles/${p.slug}/`;
  const title = clean(p.title);
  const excerpt = clean(p.excerpt).slice(0, 300);
  const img = imageOf(p);
  const related = [
    ...POSTS.filter(o => o.slug !== p.slug && o.category === p.category),
    ...POSTS.filter(o => o.slug !== p.slug && o.category !== p.category)
  ].slice(0, 3);
  const encUrl = encodeURIComponent(canonical);
  const encTitle = encodeURIComponent(title);
  const encText = encodeURIComponent(excerpt);
  const emailSubject = encodeURIComponent(`I thought you might enjoy: ${title}`);
  const emailBody = encodeURIComponent(`${excerpt}\n\nRead the article here:\n${canonical}`);
  const share = (cls, label, href, icon, extra = 'target="_blank" rel="noopener noreferrer"') =>
    `<a class="share-link share-${cls}" href="${href}" ${extra} aria-label="Share on ${label}" title="${label}"><span class="share-icon">${shareIcons[icon]}</span><span>${label}</span></a>`;
  const tags = (Array.isArray(p.tags) ? p.tags : []).map(t => `<span class="tag">#${esc(t)}</span>`).join(' ');
  const health = p.category === 'Nursing'
    ? `<aside class="notice" role="note"><strong>Educational information only.</strong> This article is for general learning and is not medical advice or a substitute for care from a qualified professional. Read the full <a href="../../disclaimer.html">disclaimer</a>.</aside>`
    : '';
  const body = `  <article class="article">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="../../">Home</a> / <a href="../../category/${catOf(p.category).slug}/">${esc(p.category)}</a></nav>
    <h1>${esc(title)}</h1>
    <div class="byline"><span>By ${esc(author)}</span>${isDate(p.date) ? `<time datetime="${p.date}">${fmtDate(p.date)}</time>` : ''}${isDate(p.updated) && p.updated !== p.date ? `<span>Updated ${fmtDate(p.updated)}</span>` : ''}<span>${Math.max(1, Number(p.readTime) || 1)} min read</span></div>
    <figure class="article-cover"><img src="../../${esc(img)}" alt="${esc(title)}"></figure>
    <div class="prose">${String(p.content || '').trim()}</div>
    ${health}
    <div class="tags">${tags}</div>
    <section class="share-section" aria-label="Share this article">
      <div class="share-heading"><span class="section-kicker">Enjoyed this article?</span><h2>Share This Article</h2><p>Know someone who might find this useful? Share it with them.</p></div>
      <div class="share">
        ${share('whatsapp', 'WhatsApp', `https://wa.me/?text=${encTitle}%20${encUrl}`, 'whatsapp')}
        ${share('facebook', 'Facebook', `https://www.facebook.com/sharer/sharer.php?u=${encUrl}`, 'facebook')}
        ${share('x', 'X', `https://twitter.com/intent/tweet?text=${encTitle}&amp;url=${encUrl}`, 'x')}
        ${share('linkedin', 'LinkedIn', `https://www.linkedin.com/sharing/share-offsite/?url=${encUrl}`, 'linkedin')}
        ${share('telegram', 'Telegram', `https://t.me/share/url?url=${encUrl}&amp;text=${encText}`, 'telegram')}
        ${share('reddit', 'Reddit', `https://www.reddit.com/submit?url=${encUrl}&amp;title=${encTitle}`, 'reddit')}
        ${share('email', 'Email', `mailto:?subject=${emailSubject}&amp;body=${emailBody}`, 'email', '')}
        <button class="share-link share-copy" id="copyLink" type="button" aria-label="Copy article link" title="Copy link"><span class="share-icon">${shareIcons.copy}</span><span>Copy Link</span></button>
      </div>
    </section>
    ${authorCard(2)}
  </article>
  <section class="related" aria-labelledby="related-title">
    <div class="section-head"><div><span class="section-kicker">Keep reading</span><h2 id="related-title">More from the journal</h2></div></div>
    <div class="grid">
${related.map(o => card(o, 2)).join('\n')}
    </div>
  </section>`;
  write(`articles/${p.slug}/index.html`, page({
    title: `${title} | ${siteName}`, description: excerpt, canonical, depth: 2, active: 'articles', ads: true,
    ogType: 'article', ogImage: `${SITE}${img}`,
    jsonld: [{
      '@context': 'https://schema.org', '@type': 'BlogPosting', headline: title, description: excerpt,
      datePublished: isDate(p.date) ? p.date : undefined, dateModified: isDate(p.updated || p.date) ? (p.updated || p.date) : undefined,
      author: sitePerson, publisher: { '@type': 'Person', name: author }, inLanguage: 'en',
      mainEntityOfPage: { '@type': 'WebPage', '@id': canonical }, image: `${SITE}${img}`, articleSection: p.category,
      wordCount: wordCount(p)
    }, crumbsLd([['Home', SITE], [p.category, `${SITE}category/${catOf(p.category).slug}/`], [title, canonical]])],
    body
  }));
  urls.push({ loc: canonical, lastmod: p.updated || p.date });
}

/* ---------- ABOUT ---------- */
{
  const topicList = activeCategories.map(c => `<li><a href="category/${c.slug}/"><strong>${esc(c.name)}</strong></a> &ndash; ${esc(c.desc)}</li>`).join('\n        ');
  const body = `  <div class="page">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="./">Home</a> / About</nav>
    <div class="about-head">
      ${avatarHtml(0)}
      <div>
        <h1>About ${esc(author.replace(/\s*\(.*\)/, ''))}</h1>
        <p class="role">${esc(authorRole)}</p>
      </div>
    </div>
    ${aboutParagraphs.map(t => `<p>${esc(t)}</p>`).join('\n    ')}

    <h2>What you will find here</h2>
    <ul class="plain-list">
        ${topicList}
    </ul>

    <h2>Editorial standards</h2>
    <ul class="plain-list">
      <li><strong>Original purpose.</strong> Articles are prepared specifically for this journal to explain ideas, answer useful questions or share considered reflections. The aim is to add value rather than reproduce material from elsewhere.</li>
      <li><strong>Research and sources.</strong> Factual claims, especially in healthcare, education, research and technology, should be checked against reliable primary, official or specialist sources. Where a source materially supports an article, it is linked so readers can examine it themselves.</li>
      <li><strong>Editorial review.</strong> My editorial standard is to review each article for clarity, structure, usefulness and factual accuracy before publication. AI-assisted tools may support brainstorming, drafting or editing, but their output is not treated as evidence and must be checked before it is used. Articles are not described as peer-reviewed unless a genuine peer-review process has taken place.</li>
      <li><strong>Honest about limits.</strong> I distinguish professional knowledge, research-based explanation, personal reflection and topics I am still learning about. I do not claim expertise or credentials I do not hold.</li>
      <li><strong>Health content is educational.</strong> Nursing articles support general learning; they are not personal medical advice or a substitute for professional care. See the <a href="disclaimer.html">disclaimer</a>.</li>
      <li><strong>Corrections and updates.</strong> If you spot an error or an outdated statement, <a href="contact.html">please tell me</a>. I will review the issue and correct or update the article where appropriate.</li>
    </ul>

    <h2>Get in touch</h2>
    <p>Questions, feedback or ideas for collaboration? Visit the <a href="contact.html">contact page</a>${email ? ` or write to <a href="mailto:${esc(email)}">${esc(email)}</a>` : ''}.</p>
    <p><a class="btn" href="articles/">Read the latest articles</a></p>
  </div>`;
  write('about.html', page({
    title: `About ${author.replace(/\s*\(.*\)/, '')} | ${siteName}`,
    description: `Meet ${author}: ${authorRole}. Learn who writes ${siteName}, what it covers and how the articles are written.`,
    canonical: `${SITE}about.html`, depth: 0, active: 'about',
    ogType: 'profile',
    jsonld: [{ '@context': 'https://schema.org', '@type': 'AboutPage', name: `About ${siteName}`, url: `${SITE}about.html`, mainEntity: { ...sitePerson, description: authorBio, image: `${SITE}${authorPhoto}` } },
      crumbsLd([['Home', SITE], ['About', `${SITE}about.html`]])],
    body
  }));
  urls.push({ loc: `${SITE}about.html`, lastmod: TODAY });
}

/* ---------- CONTACT ---------- */
{
  const body = `  <div class="page">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="./">Home</a> / Contact</nav>
    <h1>Contact</h1>
    <p>I would love to hear from you: questions about an article, corrections, feedback or collaboration ideas. Fill in the form or write to me directly${email ? ` at <a href="mailto:${esc(email)}">${esc(email)}</a>` : ''}.</p>
    <form class="form" id="contactForm" action="${esc(contactEndpoint)}" method="POST">
      <label>Your name<input type="text" name="name" required autocomplete="name" maxlength="120"></label>
      <label>Your email<input type="email" name="email" required autocomplete="email" maxlength="200"></label>
      <label>Message<textarea name="message" required maxlength="4000"></textarea></label>
      <input type="text" name="_gotcha" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">
      <input type="hidden" name="_subject" value="New message from ${esc(siteName)}">
      <button class="btn" type="submit">Send message</button>
      <p class="form-status" id="formStatus" role="status" aria-live="polite"></p>
    </form>
    <p class="form-note">Please do not include passwords, financial details or confidential patient information. I cannot give personal medical advice. See the <a href="disclaimer.html">disclaimer</a> and <a href="privacy.html">Privacy Policy</a> for how messages are handled.</p>
  </div>`;
  write('contact.html', page({
    title: `Contact | ${siteName}`,
    description: `Get in touch with ${author}: questions, feedback, corrections and collaboration enquiries for ${siteName}.`,
    canonical: `${SITE}contact.html`, depth: 0, active: 'contact',
    jsonld: [{ '@context': 'https://schema.org', '@type': 'ContactPage', name: `Contact ${siteName}`, url: `${SITE}contact.html` },
      crumbsLd([['Home', SITE], ['Contact', `${SITE}contact.html`]])],
    body
  }));
  urls.push({ loc: `${SITE}contact.html`, lastmod: TODAY });
}

/* ---------- LEGAL PAGES (privacy, disclaimer) ---------- */
for (const [file, title, name, desc] of [
  ['privacy.html', 'Privacy Policy', 'privacy.html', `Read the privacy policy for ${siteName}: contact forms, newsletter, browser storage, Google Fonts, Google AdSense and third-party services.`],
  ['disclaimer.html', 'Disclaimer', 'disclaimer.html', `Important information about the educational purpose of ${siteName}, medical content, accuracy, external links and advertising.`]
]) {
  const frag = fragment(name);
  const body = `  <article class="page legal">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="./">Home</a> / ${title}</nav>
    <h1>${title}</h1>
    <p class="updated">Last updated: ${esc(frag.updated)}</p>
    <div class="prose">
${frag.html}
    </div>
  </article>`;
  write(file, page({
    title: `${title} | ${siteName}`, description: desc, canonical: `${SITE}${file}`, depth: 0,
    jsonld: [crumbsLd([['Home', SITE], [title, `${SITE}${file}`]])], body
  }));
  urls.push({ loc: `${SITE}${file}`, lastmod: TODAY });
}

/* ---------- 404 ---------- */
write('404.html', page({
  title: `Page not found | ${siteName}`, description: 'The page you were looking for could not be found.',
  canonical: `${SITE}404.html`, depth: 0, robots: 'noindex,follow',
  body: `  <div class="page" style="text-align:center">
    <h1>Page not found</h1>
    <p>Sorry, that page does not exist or may have moved. Try one of these instead:</p>
    <p><a class="btn" href="${SITE}">Go to the homepage</a> <a class="btn ghost" href="${SITE}articles/">Browse articles</a></p>
  </div>`
}));

/* ---------- sitemap + search index ---------- */
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url><loc>${u.loc}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`).join('\n')}
</urlset>
`);
write('js/search-index.js', `/* Generated by scripts/build-site.mjs - do not edit by hand. */\nwindow.SEARCH_INDEX = ${JSON.stringify(POSTS.map(p => ({
  slug: p.slug, title: clean(p.title), category: p.category, excerpt: clean(p.excerpt),
  tags: (p.tags || []).map(String), image: imageOf(p)
})))};\nwindow.SEARCH_CATEGORIES = ${JSON.stringify(Object.fromEntries(activeCategories.map(c => [c.name, c.slug])))};\n`);

console.log(`Built ${POSTS.length} articles, ${activeCategories.length} topic pages, About, Contact, Privacy, Disclaimer, 404, All Articles, sitemap.xml (${urls.length} URLs) and the search index.`);
