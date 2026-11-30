"""Convert the public Shopify JSON of kyshmysh.com into src/data/*.json.
Usage: python3 scripts/import_shopify.py <dir with products1.json, products2.json, collections.json, coll/, pages/>
Re-run whenever the live catalogue changes (or replace with a Storefront API fetch)."""
import json, re, sys, html, os, glob
from datetime import datetime
src = sys.argv[1]
out = os.path.join(os.path.dirname(__file__), '..', 'src', 'data')
os.makedirs(out, exist_ok=True)

def img(u, w=1600):
    return u + ('&' if '?' in u else '?') + f'width={w}'

SMALL = {'a','an','and','of','the','in','on','with','for','to'}
def tc(s):
    words = s.strip().lower().replace('_', '/').split()
    r = []
    for i, w in enumerate(words):
        r.append(w if (i and w in SMALL) else w[:1].upper()+w[1:])
    return ' '.join(r).replace(' - ', ' – ')

def clean_html(h):
    h = h or ''
    h = re.sub(r'<!--.*?-->', '', h, flags=re.S)
    h = re.sub(r'<(script|style|iframe)[^>]*>.*?</\1>', '', h, flags=re.S)
    h = re.sub(r'<(/?)(p|ul|ol|li|strong|b|em|i|br|h[1-6])\b[^>]*>', r'<\1\2>', h)
    h = re.sub(r'<(?!/?(p|ul|ol|li|strong|b|em|i|br|h[1-6])\b)[^>]+>', '', h)
    h = re.sub(r'<p>\s*(&nbsp;)?\s*</p>', '', h)
    return h.strip()

def plain(h):
    t = re.sub(r'<[^>]+>', ' ', h or ''); t = html.unescape(t)
    return re.sub(r'\s+', ' ', t).strip()

P = []
for f in ['products1.json', 'products2.json']:
    P += json.load(open(os.path.join(src, f)))['products']
membership = {}
for f in glob.glob(os.path.join(src, 'coll', '*.json')):
    h = os.path.basename(f)[:-5]
    try: ps = json.load(open(f))['products']
    except Exception: continue
    for p in ps: membership.setdefault(p['handle'], []).append(h)

def norm_size(v):
    k = v.strip().lower().replace('-', '/').replace(' ', '')
    return {'s/m':'S/M','m/l':'M/L','l/xl':'L/XL','onesize':'One size','one/size':'One size'}.get(k, v.strip())

products = []
for p in P:
    opts = [o for o in p['options'] if not (o['name'] == 'Title' and o['values'] == ['Default Title'])]
    options = [{'name': tc(o['name']) if o['name'].isupper() else o['name'],
                'values': [norm_size(v) if o['name'].lower() in ('size','s/m') else v for v in o['values']]} for o in opts]
    variants = []
    for v in p['variants']:
        vo = [x for x in [v['option1'], v['option2'], v['option3']] if x and x != 'Default Title']
        if opts and opts[0]['name'].lower() in ('size','s/m'): vo = [norm_size(x) for x in vo[:1]] + vo[1:]
        variants.append({'id': str(v['id']), 'title': ' / '.join(vo) or 'Default', 'options': vo,
                         'price': float(v['price']),
                         'compareAtPrice': float(v['compare_at_price']) if v['compare_at_price'] and float(v['compare_at_price']) > float(v['price']) else None,
                         'available': bool(v['available'])})
    title = tc(p['title'])
    images = [{'src': img(i['src']), 'width': i['width'] or 1200, 'height': i['height'] or 1600,
               'alt': f"{title} by Kyshmysh" + (f", view {n+1}" if n else '')} for n, i in enumerate(p['images'][:8])]
    desc = clean_html(p['body_html'])
    products.append({
        'id': str(p['id']), 'handle': p['handle'], 'title': title,
        'description': desc, 'excerpt': plain(desc)[:180],
        'tags': p['tags'], 'productType': p['product_type'],
        'collections': sorted(set(membership.get(p['handle'], []))),
        'options': options, 'variants': variants, 'images': images,
        'price': min(v['price'] for v in variants),
        'available': any(v['available'] for v in variants),
        'createdAt': p['created_at'], 'publishedAt': p['published_at'],
    })
products.sort(key=lambda x: x['publishedAt'] or '', reverse=True)
json.dump(products, open(os.path.join(out, 'products.json'), 'w'), ensure_ascii=False, separators=(',', ':'))

cols = []
for c in json.load(open(os.path.join(src, 'collections.json')))['collections']:
    if c['handle'] in ('frontpage',): continue
    n = sum(1 for p in products if c['handle'] in p['collections'])
    if not n: continue
    cols.append({'handle': c['handle'], 'title': tc(c['title']), 'description': plain(c.get('body_html') or ''),
                 'image': img(c['image']['src']) if c.get('image') else None, 'count': n})
json.dump(cols, open(os.path.join(out, 'collections.json'), 'w'), ensure_ascii=False, indent=1)

# Blog from the Atom feed
atom = open(os.path.join(src, 'pages', 'blogs_news.atom.html'), encoding='utf-8').read()
posts = []
for e in re.findall(r'<entry>(.*?)</entry>', atom, re.S):
    g = lambda t: (re.search(rf'<{t}[^>]*>(.*?)</{t}>', e, re.S) or [None, ''])[1]
    link = re.search(r'<link[^>]*href="([^"]+)"', e).group(1)
    content = html.unescape(g('content'))
    m = re.search(r'<img[^>]*src="([^"]+)"', content)
    image = re.sub(r'_\d+x\d*(\.\w+)', r'\1', m.group(1)) if m else None
    if image and image.startswith('//'): image = 'https:' + image
    author = plain(g('name'))
    if '@' in author: author = 'Team Kyshmysh'
    body = clean_html(content)
    posts.append({'slug': link.rstrip('/').split('/')[-1], 'title': html.unescape(plain(g('title'))),
                  'publishedAt': g('published').strip(), 'author': author,
                  'tags': re.findall(r'<category term="([^"]+)"', e),
                  'image': img(image, 1600) if image else None,
                  'excerpt': plain(html.unescape(g('summary')))[:220] or plain(body)[:220], 'body': body})
# Featured image (og:image) and topic tags per article
import subprocess
for p in posts:
    try:
        page = subprocess.run(['curl', '-sL', '-A', 'Mozilla/5.0', 'https://www.kyshmysh.com/blogs/news/' + p['slug']], capture_output=True, text=True, timeout=30).stdout
        m = re.search(r'property="og:image" content="([^"]+)"', page)
        if m:
            u = m.group(1); u = 'https:' + u if u.startswith('//') else u.replace('http://', 'https://')
            p['image'] = img(u)
    except Exception as ex:
        print('og:image failed for', p['slug'], ex)
    s_ = (p['title'] + ' ' + p['body'][:400]).lower()
    p['tags'] = sorted({t for t, k in [('Dresses', 'dress'), ('Kimonos', 'kimono'), ('Loungewear', 'pajama'), ('Loungewear', 'pyjama'), ('Fabric guides', 'fabric')] if k in s_}) or ['Style notes']
json.dump(posts, open(os.path.join(out, 'posts.json'), 'w'), ensure_ascii=False, indent=1)
print(len(products), 'products,', len(cols), 'collections,', len(posts), 'posts')
