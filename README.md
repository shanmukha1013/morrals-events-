# Yashwika Events website

A static site with no framework and no build step. Open `index.html` in a browser, or upload the folder to any static host. It is deployed on Vercel: every push to `main` publishes the site.

```
index.html                  the whole page
assets/css/styles.css       styles (mobile first)
assets/js/main.js           menu, gallery layout and filters, photo viewer, WhatsApp form
assets/img/work/            web-optimised portfolio photos (WebP, 3 sizes each)
assets/img/og-image.jpg     preview image for links shared on WhatsApp or social media
assets/icons/               favicons
mephotos/                   original photos, kept locally and not in this repository
tools/optimize_images.py    rebuilds assets/img from mephotos
```

To preview locally with a server, run `python -m http.server` in this folder and open http://localhost:8000.

## Contact details

- WhatsApp: every WhatsApp button links to `https://wa.me/919381351796`.
- Phone: every number links to `tel:+919381351796`.
- If the number changes, search and replace `919381351796`, `93813 51796` and `93813-51796` in `index.html`, and `WA_NUMBER` in `assets/js/main.js`.
- The number is shown in the header, the hero, the contact card, the footer and the fixed Call / WhatsApp bar on phones and tablets.

The enquiry form does not send anything to a server. It checks the required fields, builds the message and opens WhatsApp with the message ready to send.

## Adding photos

1. Put the new photo in `mephotos/`.
2. Add a line to `PHOTOS` in `tools/optimize_images.py`, then run `python tools/optimize_images.py` (needs Pillow: `pip install pillow`).
3. In `index.html`, copy an existing `<li class="g-item">` in the gallery and update:
   - the image file names
   - `width` and `height`
   - `alt`, `data-title` and `data-tag`
   - `data-cat`: one of `pastel`, `jungle`, `adventure`, `sea`, `littleones`
   - `data-shape`: `w` for wide panoramas, `t` for tall phone photos, `f` for square-ish photos

   The gallery arranges itself automatically, without gaps, for any mix of shapes.
4. Update the photo counts on the filter buttons.

## Photos left out on purpose

These files in the local `mephotos/` folder are not on the site:

| File | Reason |
| --- | --- |
| `3.10.35 PM (2)`, `3.10.39 PM (1)` | exact duplicates of other photos |
| `3.12.09 PM`, `3.12.09 PM (1)`, `3.12.10 PM (1)`, `3.12.10 PM (2)` | carry another studio's watermark and phone number |
| `3.12.12 PM` | carries another studio's watermark |
| `3.12.13 PM (1)` | carries a third-party Instagram tag |

If any of these are Yashwika Events' own work, use clean copies without the watermark and add them as described above.

## Going live

- The site is live at https://yashwika-events.vercel.app. If it moves to its own domain, update the canonical link, `og:url`, `og:image` and the `url`/`image` in the structured data in `index.html` (link previews on WhatsApp need the full URL), and add the domain in the Vercel project settings.
- The Services section lists only what the portfolio photos show: first birthdays, themed kids' parties, home setups, and outdoor and venue styling. If Yashwika Events also does weddings, engagements or other events, add them, ideally with photos.

## Search engines

- `sitemap.xml` and `robots.txt` tell search engines what to index. Update `<lastmod>` in `sitemap.xml` when the page changes.
- The structured data in `index.html` (`WebSite` with `name` and `alternateName`) is what Google uses for the site name shown above the result.
- Google: add the site in Google Search Console, verify it, and submit `sitemap.xml`. Bing: import the site from Google Search Console in Bing Webmaster Tools (Bing also powers Yahoo and DuckDuckGo results).
- The `*.txt` file named after a long hex key is the IndexNow key, used to notify Bing, Yandex, Seznam and Naver when the page changes. Keep it.
- `vercel.json` redirects the old morrals-events.vercel.app address to yashwika-events.vercel.app.
