"""Gera en/index.html a partir de index.html trocando só os textos (estrutura idêntica)."""
import json, re, sys, html
src, mapping_path, out = sys.argv[1:4]
M = json.load(open(mapping_path, encoding='utf-8'))
ATTRS = ('alt','aria-label','title','content','data-title','data-meta','data-alt','data-label','placeholder','data-tip','data-url')
PATH_ATTRS = ('href','src','data-thumb')
s = open(src, encoding='utf-8').read()
missing = set()

def tr(text):
    key = ' '.join(text.split())
    if not key: return text
    if key in M:
        lead = re.match(r'^\s*', text).group(0); trail = re.search(r'\s*$', text).group(0)
        return lead + M[key] + trail
    if re.search(r'[À-ú]', key): missing.add(key)
    return text

def fix_tag(tag):
    def attr(m):
        name, q, val = m.group(1), m.group(2), m.group(3)
        if name in ATTRS:
            val = tr(val)
        if name in PATH_ATTRS and re.match(r'(assets|css|js)/', val):
            val = '../' + val
        return f'{name}={q}{val}{q}'
    return re.sub(r'([a-zA-Z-:]+)=(["\'])(.*?)\2', attr, tag, flags=re.S)

parts = re.split(r'(<[^>]+>)', s)
skip = None
out_parts = []
for p in parts:
    if p.startswith('<'):
        low = p.lower()
        m = re.match(r'<\s*(/?)\s*([a-z0-9]+)', low)
        if m:
            closing, name = m.group(1), m.group(2)
            if skip and closing and name == skip: skip = None
            elif not skip and not closing and name in ('script','style','svg') and not low.endswith('/>'): skip = name
        out_parts.append(fix_tag(p) if not p.startswith('<!--') else p)
    else:
        out_parts.append(p if skip else tr(p))
res = ''.join(out_parts)
res = res.replace('<html lang="pt-BR">', '<html lang="en">', 1)
res = res.replace('<link rel="canonical" href="https://thiagobrito.is-a.dev/" />', '<link rel="canonical" href="https://thiagobrito.is-a.dev/en/" />', 1)
# prévia de link e dados estruturados em inglês
for pt, en in [
    ('og-pt.jpg', 'og-en.jpg'),
    ('<meta property="og:locale" content="pt_BR" />', '<meta property="og:locale" content="en_US" />'),
    ('<meta property="og:locale:alternate" content="en_US" />', '<meta property="og:locale:alternate" content="pt_BR" />'),
    ('"url": "https://thiagobrito.is-a.dev/",', '"url": "https://thiagobrito.is-a.dev/en/",'),
    ('"jobTitle": "Desenvolvedor Fullstack",', '"jobTitle": "Full-Stack Developer",'),
    ('"name": "Universidade Católica de Brasília"', '"name": "Catholic University of Brasília"'),
    ('"APIs REST"', '"REST APIs"'),
]:
    assert pt in res, pt
    res = res.replace(pt, en)
# seletor de idioma: em /en/ o PT volta para a raiz e o EN é a página atual
res = res.replace('''<div class="lang-switch mono" role="group" aria-label="Idioma">
          <a href="./" lang="pt-BR" hreflang="pt-BR" aria-current="page" data-tip="Português">PT</a>
          <a href="en/" lang="en" hreflang="en" data-tip="English">EN</a>''', '''<div class="lang-switch mono" role="group" aria-label="Language">
          <a href="../" lang="pt-BR" hreflang="pt-BR" data-tip="Português">PT</a>
          <a href="./" lang="en" hreflang="en" aria-current="page" data-tip="English">EN</a>''', 1)
assert 'aria-label="Language"' in res, 'seletor de idioma não encontrado'
res = res.replace('content="https://thiagobrito.is-a.dev/"', 'content="https://thiagobrito.is-a.dev/en/"', 1)
# a página de bastidores tem endereço próprio em inglês
assert res.count('href="como-fiz/"') == 1, 'link para como-fiz/ não encontrado'
res = res.replace('href="como-fiz/"', 'href="how-i-built/"')
open(out, 'w', encoding='utf-8').write(res)
print('sem tradução:', len(missing))
for x in sorted(missing): print('  -', x)
