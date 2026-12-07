#!/usr/bin/env python3
"""Vygeneruje sitemap.xml ze všech HTML stránek webu.

Spuštění z kořene repozitáře:  python3 tools/sitemap.py
       jen kontrola, nic nepíše:  python3 tools/sitemap.py --kontrola

Každá stránka si sama nese canonical a hreflang v <head>; skript je jen přečte,
takže se nic nepíše dvakrát. Do sitemap jde stránka, jejíž canonical ukazuje
sama na sebe a která nemá noindex. Datum (lastmod) je datum posledního commitu souboru.
Skript zároveň kontroluje lang, title, description, canonical a vzájemnost hreflang.
"""
import datetime, html, re, subprocess, sys
from pathlib import Path

WEB = 'https://zvidave.cz'
KOREN = Path(__file__).resolve().parent.parent
VYNECHAT = {'.git', 'tools', 'redesign', 'node_modules'}


def url_souboru(p):
    rel = p.relative_to(KOREN).as_posix()
    if rel == 'index.html':
        return WEB + '/'
    if rel.endswith('/index.html'):
        return WEB + '/' + rel[:-len('index.html')]
    return WEB + '/' + rel


def hlava(p):
    s = p.read_text(encoding='utf-8')
    h = s.split('</head>', 1)[0]
    def meta(nazev):
        m = re.search(r'<meta name="%s" content="([^"]*)"' % nazev, h)
        return html.unescape(m.group(1)) if m else None
    lang = re.search(r'<html[^>]*\blang="([^"]+)"', s)
    title = re.search(r'<title>([^<]*)</title>', h)
    canon = re.search(r'<link rel="canonical" href="([^"]+)"', h)
    alt = re.findall(r'<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"', h)
    return {
        'lang': lang.group(1) if lang else None,
        'title': title.group(1).strip() if title else None,
        'description': meta('description'),
        'robots': meta('robots') or '',
        'canonical': canon.group(1) if canon else None,
        'hreflang': dict(alt),
    }


def lastmod(p):
    r = subprocess.run(['git', 'log', '-1', '--format=%cs', '--', str(p)],
                       cwd=KOREN, capture_output=True, text=True)
    zmena = subprocess.run(['git', 'status', '--porcelain', '--', str(p)],
                           cwd=KOREN, capture_output=True, text=True).stdout.strip()
    if r.stdout.strip() and not zmena:
        return r.stdout.strip()
    return datetime.date.today().isoformat()


def main():
    jen_kontrola = '--kontrola' in sys.argv
    stranky = {}
    for p in sorted(KOREN.rglob('*.html')):
        if VYNECHAT & set(p.relative_to(KOREN).parts):
            continue
        stranky[url_souboru(p)] = (p, hlava(p))

    chyby = []
    do_mapy = []
    for url, (p, h) in stranky.items():
        jmeno = p.relative_to(KOREN).as_posix()
        for k in ('lang', 'title', 'description', 'canonical'):
            if not h[k]:
                chyby.append(f'{jmeno}: chybí {k}')
        if '—' in (h['title'] or '') + (h['description'] or ''):
            chyby.append(f'{jmeno}: em-dash v title/description (patří tam –)')
        if 'noindex' in h['robots']:
            print(f'  {jmeno}: noindex – do sitemap nepatří')
            continue
        if h['canonical'] != url:
            print(f'  {jmeno}: canonical vede jinam ({h["canonical"]}) – do sitemap nepatří')
            continue
        alt = h['hreflang']
        if alt:
            if url not in alt.values():
                chyby.append(f'{jmeno}: hreflang neodkazuje sám na sebe')
            if 'x-default' not in alt:
                chyby.append(f'{jmeno}: chybí hreflang x-default')
            for jazyk, cil in alt.items():
                if jazyk == 'x-default':
                    if cil not in stranky:
                        chyby.append(f'{jmeno}: x-default {cil} neexistuje')
                    continue
                if cil not in stranky:
                    chyby.append(f'{jmeno}: hreflang {jazyk} → {cil} neexistuje')
                    continue
                druha = stranky[cil][1]
                if druha['hreflang'].get(jazyk) != cil or url not in druha['hreflang'].values():
                    chyby.append(f'{jmeno}: hreflang {jazyk} → {cil} není oboustranný')
                if druha['lang'] != jazyk:
                    chyby.append(f'{cil}: hreflang {jazyk}, ale <html lang="{druha["lang"]}">')
        do_mapy.append((url, p, alt))

    do_mapy.sort(key=lambda x: x[0])
    radky = ['<?xml version="1.0" encoding="UTF-8"?>',
             '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
             '        xmlns:xhtml="http://www.w3.org/1999/xhtml">']
    for url, p, alt in do_mapy:
        radky.append('  <url>')
        radky.append(f'    <loc>{url}</loc>')
        radky.append(f'    <lastmod>{lastmod(p)}</lastmod>')
        for jazyk, cil in alt.items():
            radky.append(f'    <xhtml:link rel="alternate" hreflang="{jazyk}" href="{cil}"/>')
        radky.append('  </url>')
    radky.append('</urlset>')

    for url, p, _ in do_mapy:
        print(f'  ✓ {url}')
    if chyby:
        print('\nChyby:')
        for c in chyby:
            print('  ✗ ' + c)
        sys.exit(1)
    if not jen_kontrola:
        (KOREN / 'sitemap.xml').write_text('\n'.join(radky) + '\n', encoding='utf-8')
        print(f'\nsitemap.xml: {len(do_mapy)} adres')


if __name__ == '__main__':
    main()
