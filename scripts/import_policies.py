"""Pull policy/info page bodies from saved kyshmysh.com HTML into src/data/policies.json.
Usage: python3 scripts/import_policies.py <pages dir>"""
import re, html, json, sys, os
d = sys.argv[1]
def body(f):
    s = open(os.path.join(d, f), encoding='utf-8', errors='ignore').read()
    m = re.search(r'<div class="(?:rte|shopify-policy__body)[^"]*"[^>]*>(.*?)</div>\s*</div>', s, re.S) or re.search(r'class="rte[^"]*"[^>]*>(.*?)</div>', s, re.S)
    h = m.group(1) if m else ''
    h = re.sub(r'<!--.*?-->', '', h, flags=re.S)
    h = re.sub(r'<(script|style)[^>]*>.*?</\1>', '', h, flags=re.S)
    h = re.sub(r'<(/?)(p|ul|ol|li|strong|b|em|br|h[1-6])\b[^>]*>', r'<\1\2>', h)
    h = re.sub(r'<(?!/?(p|ul|ol|li|strong|b|em|br|h[1-6])\b)[^>]+>', '', h)
    h = re.sub(r'<(p|li|h\d)>\s*(&nbsp;|\s)*</\1>', '', h)
    h = h.replace('<b>', '<strong>').replace('</b>', '</strong>')
    return h.strip()
out = {k: body(f) for k, f in {
    'shipping': 'pages_shipping-policy.html', 'refund': 'pages_refund-exchange-policy.html',
    'washing': 'pages_washing-instructions.html', 'privacy': 'policies_privacy-policy.html',
    'terms': 'policies_terms-of-service.html', 'about': 'pages_about-us.html'}.items()}
for k, v in out.items(): print(k, len(v), v[:160].replace('\n', ' '))
json.dump(out, open(os.path.join(os.path.dirname(__file__), '..', 'src', 'data', 'policies.json'), 'w'), ensure_ascii=False, indent=1)
