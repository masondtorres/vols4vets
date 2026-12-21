"""Generate static language homepages from the English markup and reviewed copy."""
from html import escape, unescape
from html.parser import HTMLParser
from pathlib import Path
import re
import sys

root = Path(__file__).resolve().parents[1]
source = (root / 'index.html').read_text()
catalog = dict()
for i, line in enumerate((root / 'scripts/localized-home.tsv').read_text().splitlines(), 1):
    english, *localized = line.split('\t')
    assert len(localized) == 4 and all(localized), f'Untranslated line {i}'
    assert english not in catalog, f'Duplicate source line {i}'
    catalog[english] = localized

notes = [
    'Esta página está en español. Algunos recursos, formularios y sitios oficiales enlazados están en inglés. Para buscar en el sitio, usa términos en inglés.',
    'Diese Startseite ist auf Deutsch. Einige verlinkte Ressourcen, Formulare und offizielle Websites sind auf Englisch. Verwenden Sie englische Suchbegriffe für die Website-Suche.',
    'Esta página está em português. Alguns recursos, formulários e sites oficiais nos links estão em inglês. Para pesquisar no site, use termos em inglês.',
    'Cette page est en français. Certains guides, formulaires et sites officiels accessibles par les liens sont en anglais. Utilisez des termes anglais pour rechercher sur le site.',
]
unchanged = {'Vols4Vets', 'Knoxville', 'Mountain Home VA', '.', '·', '↗'}
lines = source.splitlines(keepends=True)
line_offsets = [0]
for line in lines:
    line_offsets.append(line_offsets[-1] + len(line))


class SourceTranslation(HTMLParser):
    def __init__(self, locale):
        super().__init__(convert_charrefs=True)
        self.locale = locale
        self.skip = False
        self.subs = []

    def source_offset(self):
        line, col = self.getpos()
        return line_offsets[line - 1] + col

    def handle_starttag(self, tag, attrs):
        if tag in {'script', 'style'}:
            self.skip = True
        attrs = dict(attrs)
        selected = {'aria-label','placeholder'}
        if tag == 'meta' and (attrs.get('name') in {'description','twitter:title','twitter:description'} or attrs.get('property') in {'og:title','og:description'}):
            selected.add('content')
        raw = self.get_starttag_text()
        for attr in selected:
            match = re.search(r'(?<![\w:-])' + re.escape(attr) + r'="([^"]*)"', raw)
            if match and unescape(match[1]) in catalog:
                start, end = match.span(1)
                self.subs.append((self.source_offset()+start,self.source_offset()+end,escape(catalog[unescape(match[1])][self.locale], quote=True)))

    def handle_endtag(self, tag):
        if tag in {'script','style'}:
            self.skip = False

    def handle_data(self, text):
        key = text.strip()
        if self.skip or not key or key in unchanged or key in {'EN','ES','DE','PT-BR','FR'}:
            return
        if key not in catalog:
            raise ValueError(f'Homepage text missing translations: {key!r}')
        # HTMLParser decodes entities in data. Recover the raw span up to the next tag.
        start = self.source_offset()
        end = source.index('<', start)
        raw = source[start:end]
        prefix = len(raw)-len(raw.lstrip())
        suffix = len(raw)-len(raw.rstrip())
        self.subs.append((start+prefix,end-suffix,escape(catalog[key][self.locale], quote=False)))

for i, (route, language) in enumerate([('es','es'),('de','de'),('pt-br','pt-BR'),('fr','fr')]):
    parser = SourceTranslation(i)
    parser.feed(source)
    output = source
    for start, end, replacement in sorted(parser.subs, reverse=True):
        output = output[:start] + replacement + output[end:]
    output = output.replace('<html lang="en">',f'<html lang="{language}">',1)
    output = output.replace('href="https://www.vols4vets.com/">\n  <link rel="alternate"',f'href="https://www.vols4vets.com/{route}">\n  <link rel="alternate"',1)
    output = output.replace('property="og:url" content="https://www.vols4vets.com/"',f'property="og:url" content="https://www.vols4vets.com/{route}"')
    output = output.replace('aria-label="English" aria-current="page"','aria-label="English"')
    output = re.sub(rf'(<a href="/{route}"[^>]*)(>)',r'\1 aria-current="page"\2',output,count=1)
    output = output.replace('<a class="brand" href="/"',f'<a class="brand" href="/{route}"')
    output = output.replace('</form>', f'</form>\n      <small class="v4v-language-note">{escape(notes[i])}</small>',1)
    output = output.replace('href="/get-the-guide"', f'href="/{route}/get-the-guide"')
    output = output.replace('href="/resources-crisis-support"', f'href="/{route}/urgent-help"')
    output = output.replace('href="/sections/start-here-when-it-is-urgent"', f'href="/{route}/urgent-help"')
    output = output.replace('href="/homeless-veteran-help-east-tennessee"', f'href="/{route}/housing-help"')
    destination = root / f'{route}.html'
    if '--check' in sys.argv:
        assert destination.read_text() == output, f'{destination.name} needs regeneration'
    else:
        destination.write_text(output)
