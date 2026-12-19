"""Build source-verified native crisis and housing starting paths."""
from html import escape
import json
from pathlib import Path
import re
import sys

root = Path(__file__).resolve().parents[1]
catalog = json.loads((root/'scripts/localized-urgent-guides.json').read_text())
site = 'https://www.vols4vets.com'
reviewed_dates = {
    'es': ('Contactos oficiales verificados el', '19 de diciembre de 2026'),
    'de': ('Offizielle Kontaktangaben geprüft am', '19. Dezember 2026'),
    'pt-br': ('Contatos oficiais verificados em', '19 de dezembro de 2026'),
    'fr': ('Coordonnées officielles vérifiées le', '19 décembre 2026'),
}
routes = {
    'urgent-help': ('resources-crisis-support',0),
    'housing-help': ('homeless-veteran-help-east-tennessee',10),
}

def link(dest,text,cls='button'):
    return f'<a class="{cls}" href="{dest}">{escape(text)}</a>'

def path_part(locale, slug):
    return f'/{locale}/{slug}' if locale in catalog else f'/{routes[slug][0]}'

def page(home, locale, slug, strings):
    assert len(strings) == 21 and all(strings)
    c = strings
    file, title_index = routes[slug]
    h = [escape(t) for t in strings]
    crisis = slug == 'urgent-help'
    path = path_part(locale, slug)
    title = h[title_index]
    desc = h[3 if crisis else 11]
    if crisis:
        content = f'''<h2>{h[2]}</h2><p>{h[3]}</p>
<div class="actions">{link('tel:988', c[4])}{link('sms:838255', c[5], 'button button-secondary')}{link('https://www.veteranscrisisline.net/get-help-now/chat/',c[6],'button button-secondary')}</div>
<h2>{h[7]}</h2><p>{h[8]}</p>
<p>{link('https://www.veteranscrisisline.net/get-help-now/military-crisis-line/',c[9],'button button-secondary')}</p>
<p>{link(path_part(locale,'housing-help'),c[10],'button button-secondary')}</p>'''
    else:
        content = f'''<p>{h[11]}</p>
<div class="actions">{link('tel:18774243838',c[12])}{link('https://department.va.gov/homeless/nationalcallcenter/',c[13],'button button-secondary')}</div>
<h2>{h[14]}</h2><p>{h[15]}</p>
<h2>{h[16]}</h2><p>{h[17]}</p>
<p>{link('https://www.va.gov/find-locations/',c[18],'button button-secondary')}</p>
<p>{link(path_part(locale,'urgent-help'),c[0],'button button-secondary')}</p>'''
    verified_label, verified_date = reviewed_dates[locale]
    main = f'''<main id="main" class="localized-help"><section class="hero"><div class="container page-intro"><h1>{title}</h1></div></section>
<section class="section"><div class="container content-narrow readable-stack">
<div class="notice notice-danger">{h[1]}</div>
{content}
<p class="small">{verified_label} <time datetime="2026-12-19">{verified_date}</time>.</p>
<p>{link(f'/{file}',c[19],'button button-secondary')}</p><p>{h[20]}</p>
</div></section></main>'''
    doc = re.sub(r'<main id="main".*?</main>',main,home,count=1,flags=re.S)
    doc = doc.replace('</head>', '<style>.localized-help{overflow-wrap:anywhere}.localized-help .button{min-width:0;max-width:100%;white-space:normal;text-align:center}</style>\n</head>',1)
    doc = re.sub(r'<title>.*?</title>',f'<title>{title} | Vols4Vets</title>',doc,count=1)
    doc = re.sub(r'(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*',lambda m:m[1]+desc,doc)
    doc = re.sub(r'(<meta (?:name|property)="(?:og:title|twitter:title)" content=")[^"]*',lambda m:m[1]+title,doc)
    doc = re.sub(r'(<link rel="canonical" href=")[^"]*',lambda m:m[1]+site+path,doc)
    doc = re.sub(r'(<meta property="og:url" content=")[^"]*',lambda m:m[1]+site+path,doc)
    def alternates(m):
        language = m[1].lower()
        return f'<link rel="alternate" hreflang="{m[1]}" href="{site}{path_part(language,slug)}">'
    doc = re.sub(r'<link rel="alternate" hreflang="([^"]+)" href="[^"]*">',alternates,doc)
    def scope(m):
        bar = m[0]
        for lang in ['en',*catalog]:
            old = '/' if lang == 'en' else '/'+lang
            bar = bar.replace(f'href="{old}"',f'href="{path_part(lang,slug)}"')
        return bar
    doc = re.sub(r'<div class="v4v-language .*?</header>',scope,doc,count=1,flags=re.S)
    return doc

for locale, strings in catalog.items():
    home = (root/f'{locale}.html').read_text()
    for slug in routes:
        destination = root/locale/(slug+'.html')
        doc = page(home,locale,slug,strings)
        if '--check' in sys.argv:
            assert destination.read_text() == doc, destination
        else:
            destination.parent.mkdir(exist_ok=True)
            destination.write_text(doc)
