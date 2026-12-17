#!/usr/bin/env python3
"""Refresh static public headers without changing content, footer destinations, or routes."""
from pathlib import Path
import re
root=Path(__file__).resolve().parents[1]
shell='''<aside class="v4-urgent" aria-label="Veterans Crisis Line">
  <div class="v4-wrap">
    <strong>Veterans Crisis Line</strong>
    <a href="tel:988">Call 988, then press 1</a>
    <a href="sms:838255">Text 838255</a>
    <a href="https://www.veteranscrisisline.net/get-help-now/chat/">Crisis chat</a>
    <a href="tel:911">Immediate danger: 911</a>
  </div>
</aside>
<aside class="v4-housing" aria-label="Urgent housing help">
  <div class="v4-wrap"><strong>Need a safe place tonight?</strong><a href="tel:+18774243838">VA housing: 877-424-3838</a></div>
</aside>
<header class="v4-header">
  <div class="v4-wrap v4-head">
    <a class="v4-brand" href="/" aria-label="Vols4Vets home"><img src="/favicon.svg?v=v4v-orange" width="37" height="37" alt=""><span>Vols4Vets</span></a>
    <nav class="v4-nav" id="main-nav" aria-label="Main navigation">
      <a href="/resources">Find help</a>
      <a href="/help-near-you">Help near you</a>
      <a href="/sections">Free guides</a>
      <a href="/books">Books</a>
      <a href="/get-the-guide" class="v4-free">Free resources</a>
      <a href="/search">Search</a>
    </nav>
  </div>
</header>'''
paths=sorted(root.glob('*.html'))+sorted(root.glob('sections/*.html'))
for p in paths:
 s=p.read_text()
 route='/' if p.name=='index.html' else '/'+p.relative_to(root).as_posix().removesuffix('.html')
 head=shell
 # Keep the accessible skip link and the existing main. Only replace the known chrome block.
 if route in ['/resources','/help-near-you','/sections','/books','/search']:
  head=head.replace(f'href="{route}">',f'href="{route}" aria-current="page">')
 if not re.search(r'<(?:aside|div) class="(?:home-emergency|crisis-bar|v4-urgent)"[^>]*>.*?<header\b.*?</header>',s,re.S):
  raise ValueError(f'Unexpected chrome: {p}')
 s=re.sub(r'<(?:aside|div) class="(?:home-emergency|crisis-bar|v4-urgent)"[^>]*>.*?<header\b.*?</header>',lambda m:head,s,count=1,flags=re.S)
 if '/field-guide.css' not in s:
  s=s.replace('</head>','  <link rel="stylesheet" href="/field-guide.css?v=20261217">\n</head>',1)
 s=s.replace('<li><a href="/sections">Book sections</a></li>', '<li><a href="/sections">Free guides</a></li>\n          <li><a href="/books">Books</a></li>
          <li><a href="/get-the-guide">Free resources</a></li>')
 p.write_text(s)
(root/'components'/'header.html').write_text('<a class="skip-link" href="#main">Skip to main content</a>\n'+shell+'\n')
