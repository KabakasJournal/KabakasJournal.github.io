# Kabaka's Journal

### Knowledge Today. A Brighter Tomorrow.

**Kabaka's Journal** is a personal knowledge-sharing and publishing platform created by Ezeikpe Akachukwu Kingsley Kabaka.

The journal explores ideas, practical knowledge, professional development and personal experiences across healthcare, technology, education, research, writing and everyday life.

**Visit the website:** https://kabakasjournal.github.io/

---

## About the Journal

Learning does not end in one profession or discipline. Kabaka's Journal brings together different areas of knowledge in one place, making room for useful explanations, thoughtful discussions, practical lessons and ideas worth exploring.

The journal documents what I know, what I am learning, what I am building and what I believe may be useful to others.

## Topics and Categories

- **Nursing and Healthcare:** Nursing education, clinical knowledge, patient safety, healthcare practice and professional development.
- **Technology:** Software development, web development, programming, digital tools and practical technology.
- **Writing and Publishing:** Books, articles, storytelling, creative work and the writing process.
- **Education and Teaching:** Learning resources, tutorials, simplified explanations and knowledge-sharing.
- **Research:** Research methods, information analysis and evidence-informed thinking.
- **Personal Development and Life:** Experiences, reflections, lessons and ideas that encourage growth.

## Website Features

- Articles covering multiple knowledge areas.
- A separate HTML page for every article, topic, About, Contact, Privacy Policy and Disclaimer.
- Responsive design for desktop and mobile devices.
- Article search and navigation.
- Contact and newsletter features.
- Social media links.
- Search-engine-friendly metadata and sitemap.
- One-command site builder (`npm run build`).

## Technology

Kabaka's Journal is built as a lightweight static website using:

- HTML
- CSS
- JavaScript
- Git and GitHub
- Node.js and npm for supported development scripts
- GitHub Pages for website hosting

The website is designed to remain lightweight, accessible and straightforward to maintain.

---

# Project Maintenance Guide

## 1. How the site works

Every page is a real HTML file, so search engines and visitors can read it without JavaScript.
The pages are produced by one script, `scripts/build-site.mjs`, from three sources:

| Source | What it controls |
|---|---|
| `js/posts/posts-1.js` | The articles (title, category, date, image, text) |
| `js/config.js` | Site name, author details, About text, email, contact form, social links |
| `content/privacy.html`, `content/disclaimer.html` | The text of the Privacy Policy and Disclaimer |

Run `npm run build` after changing any of them. It rewrites:
`index.html`, `about.html`, `contact.html`, `privacy.html`, `disclaimer.html`, `404.html`,
`articles/index.html`, `articles/<slug>/index.html`, `category/<topic>/index.html`,
`sitemap.xml` and `js/search-index.js`.

**Do not edit those generated files by hand.** Change the source, then rebuild.

## 2. Adding an article

Follow `NEW-POST-TEMPLATE.txt`. In short: add the photo, add the article block to
`js/posts/posts-1.js`, run `npm run build`, check it in the browser, then publish.

## 3. Editing the design

All styling is in `css/style.css`. Shared page behaviour (theme switch, mobile menu, search,
contact form) is in `js/site.js`. Page layout (header, footer, menus) is in `scripts/build-site.mjs`.
Test both desktop and mobile after any change.

## 4. Contact and newsletter

The contact form posts to the Formspree address in `js/config.js` (`contactEndpoint`).
The newsletter link is the Google Form address in the same file (`newsletterEndpoint`).
After changing either, send a test message and confirm it arrives.

## 5. Google AdSense rules for this site

- The AdSense loader and one ad unit appear **only on the homepage and article pages**.
  About, Contact, Privacy, Disclaimer, topic, archive and 404 pages have no ads. Keep it that way.
- The loader must appear once per page. Never run old scripts that insert extra ad code.
- `ads.txt` must stay in the project root: `google.com, pub-6426567753637486, DIRECT, f08c47fec0942fa0`.
- Publish original, useful articles regularly. Ads cannot replace content quality.
- In AdSense, set up a consent message (Privacy & messaging) for visitors in the UK and EU.

## 6. Search engines

`sitemap.xml` is rebuilt automatically. After publishing, submit it in Google Search Console
(`https://kabakasjournal.github.io/sitemap.xml`). Topic pages with fewer than two articles are
marked `noindex` until they grow, and are left out of the sitemap.

## 7. Testing before publishing

- Run `npm run build` and open `index.html` (or use a local server).
- Click the menu, an article, About, Contact, a topic page and the search button.
- Check the photographs load on the homepage and on the article page.
- Check dark mode and the mobile layout.
- Send a test message through the contact form.

## 8. Publishing through GitHub

```powershell
git status
git add -A
git commit -m "Describe the website updates"
git push origin main
```

The `.gitignore` file keeps backups (`backup-*`, `*.bak`, `*.backup*`) out of the site.
Always read the `git status` output before committing. Allow a minute or two for GitHub Pages
to deploy, then check the live website.

## 9. Backups

Keep backups **outside** the project folder (for example in `Documents\Blog-Backups`) so they are
never published by accident.

---

## Contact

For questions, feedback, collaborations or contributions, please use the contact page:
https://kabakasjournal.github.io/contact.html

---

(c) Ezeikpe Akachukwu Kingsley (Kabaka). All rights reserved.
