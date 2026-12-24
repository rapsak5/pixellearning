#!/usr/bin/env python3
"""PixelLearning: SEO og GEO. Saetter titler, canonical, beskrivelse og strukturerede data (JSON-LD) ind
mellem <!-- seo:start --> og <!-- seo:slut --> i alle sider, og skriver sitemap.xml.
Kan koeres igen uden dubletter. Koer efter gen_tema.py, add_meta.py og tools/sprog_ind.py.
Ny side eller nyt spil: tilfoej det i SPIL herunder. Ny titel skal ogsaa ind i /sprog-en.js.
Koer: python3 tools/seo_ind.py
"""
import json, re, pathlib, datetime

ROD = pathlib.Path(__file__).resolve().parent.parent
URL = 'https://pixellearning.dk'
IDAG = datetime.date.today().isoformat()
ORG = URL + '/#org'
SITE = URL + '/#site'

# slug: (titel, spil-url eller None, sprog, maalgruppe, status, ekstra noegleord)
SPIL = {
    'odderen': ('Odderen redder havet', 'Odderen redder havet: spil om plastik i havet', '/odderen/', ['da'], 'Børn', None,
                ['havmiljø', 'plastik i havet', 'odder', 'naturspil for børn']),
    'tandfeen': ('Tandfeen', 'Tandfeen: tandbørstespil for børn', '/tandfeen/', ['da'], 'Børn', None,
                 ['tandbørstning', 'mælketænder', 'tandpleje for børn', 'venteværelse']),
    'zoo': ('Fodretid i Zoo', 'Fodretid i Zoo: spil om dyr og foder', '/fodretid/', ['da'], 'Børn', None,
            ['zoo', 'dyrepasser', 'hvad spiser dyrene', 'dyrespil for børn']),
    'kloevergaarden': ('Kløvergården', 'Kløvergården: spil om økologisk landbrug', '/kloevergaarden/', ['da'], 'Børn', None,
                       ['økologisk landbrug', 'gårdspil', 'sædskifte', 'kløver']),
    'kenddyrene': ('Kend Dyrene', 'Kend Dyrene: lyttespil om danske dyr', '/kenddyrene/', ['da', 'en', 'de'], 'Børn', None,
                   ['danske dyr', 'lyttespil', 'dyrelyde', 'børn 2 til 5 år']),
    'kendbogstaverne': ('Kend bogstaverne og tallene', 'Kend bogstaverne og tallene: lyttespil for de mindste', '/kendbogstaverne/', ['da', 'en', 'de'], 'Børn', 'Prototype',
                        ['bogstaver', 'tal', 'førskole', 'lyttespil']),
    'kendmaskinerne': ('Kend maskinerne', 'Kend maskinerne: lyttespil om maskiner', '/kendmaskinerne/', ['da', 'en', 'de'], 'Børn', 'Prototype',
                       ['maskiner', 'gravko', 'traktor', 'brandbil', 'lyttespil']),
    'skraldehelten': ('Skraldehelten', 'Skraldehelten: spil om affaldssortering for børn', '/skraldehelten/', ['da'], 'Børn', 'Prototype',
                      ['affaldssortering', 'sortering for børn', 'genbrug', 'madaffald', 'plast', 'papir', 'glas']),
    'julefrokost': ('Julefrokost på Amager', 'Julefrokost på Amager: julespil til mobilen', '/julefrokost/', ['da'], 'Voksne', None,
                    ['julespil', 'julefrokost', 'Amager', 'topscorerliste']),
    'deloitte': ('Late for the Party', 'Late for the Party: julespil til kolleger', '/deloitte/', ['en'], 'Voksne', 'Koncept',
                 ['julespil', 'julefrokost', 'kolleger', 'firmaspil']),
    'frb': ('Nå julefrokosten', 'Nå julefrokosten: julespil til kolleger', '/frb/', ['da'], 'Voksne', None,
            ['julespil', 'julefrokost', 'kolleger', 'universitet']),
}
# korte links, der sender videre til spillet
KORT = {'odderen.html': '/odderen/', 'tandfeen.html': '/tandfeen/', 'zoo.html': '/fodretid/', 'julefrokost.html': '/julefrokost/',
        'deloitte.html': '/deloitte/', 'frb.html': '/frb/'}
# spilmapper uden egen beskrivelse (bruges kun, hvis mappen ikke har noindex)
MAPPE_BESKRIV = {
    'kenddyrene': 'Kend Dyrene er et lyttespil for børn på 2 til 5 år. Lyt til stemmen, og find dyret. Over 150 danske dyr på dansk, engelsk og tysk. Spil direkte i browseren. Ingen app, intet login.',
    'kendmaskinerne': 'Kend maskinerne er et lyttespil for børn, der elsker maskiner. Lyt til stemmen, og find gravkoen, traktoren eller brandbilen. Spil direkte i browseren. Ingen app, intet login.',
    'kendbogstaverne': 'Kend bogstaverne og tallene er et lyttespil for de mindste. Stemmen siger opgaven, og barnet trykker. Spil direkte i browseren. Ingen app, intet login.',
}

FORSIDE_TITEL = 'PixelLearning: små læringsspil til børn og virksomheder'
FORSIDE_BESKRIV = ('Små pixelspil til mobilen, der lærer fra sig: om havet, dyrene, tænderne, økologisk landbrug og julefrokosten. '
                   'Spil gratis i browseren uden app og login. PixelLearning laver også læringsspil til jeres organisation.')

ORG_JSON = {
    '@type': 'Organization', '@id': ORG, 'name': 'PixelLearning', 'url': URL + '/',
    'logo': URL + '/icon-512.png', 'image': URL + '/img/del/forside.jpg',
    'slogan': 'Små spil, der lærer fra sig',
    'description': 'PixelLearning laver små pixelspil til mobilen, der lærer fra sig. Spillene kører i browseren uden app og login, '
                   'og de laves til børn, museer, zoologiske haver, tandklinikker, skoler og virksomheder.',
    'email': 'kasper@pixellearning.dk', 'telephone': '+45 24 42 54 25',
    'areaServed': ['DK', 'Norden'], 'knowsAbout': ['læringsspil', 'gamification', 'pixelspil', 'e-læring', 'spil til børn', 'serious games'],
    'founder': {'@type': 'Person', 'name': 'Kasper Bergstrøm', 'jobTitle': 'Læringsspecialist og e-læringskonsulent'},
    'sameAs': ['https://minikurser.dk/', 'https://ai-workshop.dk/'],
}


def blok(indhold):
    return '<!-- seo:start -->\n' + indhold + '\n<!-- seo:slut -->'


def jsonld(graf):
    return '<script type="application/ld+json">' + json.dumps({'@context': 'https://schema.org', '@graph': graf}, ensure_ascii=False, separators=(',', ':')) + '</script>'


def saet(fil, titel=None, canonical=None, beskriv=None, ld=None, robots=True):
    p = ROD / fil
    s = p.read_text(encoding='utf-8')
    s = re.sub(r'\n?<!-- seo:start -->.*?<!-- seo:slut -->', '', s, flags=re.S)
    if titel:
        s = re.sub(r'<title>[^<]*</title>', '<title>' + titel.replace('&', '&amp;') + '</title>', s, count=1)
    linjer = []
    if canonical and 'rel="canonical"' not in s:
        linjer.append('<link rel="canonical" href="' + canonical + '">')
    if beskriv:
        if '<meta name="description"' in s:
            s = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="' + beskriv + '">', s, count=1)
        else:
            linjer.append('<meta name="description" content="' + beskriv + '">')
    if robots:
        linjer.append('<meta name="robots" content="index, follow, max-image-preview:large">')
    if ld:
        linjer.append(jsonld(ld))
    if linjer:
        s = re.sub(r'(<title>[^<]*</title>)', lambda m: m.group(1) + '\n' + blok('\n'.join(linjer)), s, count=1)
    p.write_text(s, encoding='utf-8')


def beskrivelse(fil):
    m = re.search(r'<meta name="description" content="([^"]*)"', (ROD / fil).read_text(encoding='utf-8'))
    return m.group(1) if m else ''


def spil_json(slug, d):
    navn, titel, url, sprog, maal, status, ord = d
    j = {'@type': 'VideoGame', '@id': URL + '/' + slug + '-spil#spil', 'name': navn,
         'description': beskrivelse(slug + '-spil.html'),
         'image': URL + '/img/del/' + slug + '.jpg',
         'genre': ['Læringsspil', '3D-spil' if slug == 'skraldehelten' else 'Pixelspil'], 'keywords': ', '.join(ord),
         'gamePlatform': ['Webbrowser', 'Mobil', 'Tablet'], 'applicationCategory': 'GameApplication',
         'operatingSystem': 'Alle med en moderne browser', 'playMode': 'SinglePlayer',
         'inLanguage': sprog, 'isAccessibleForFree': True,
         'audience': {'@type': 'PeopleAudience', 'audienceType': maal},
         'author': {'@id': ORG}, 'publisher': {'@id': ORG},
         'subjectOf': {'@type': 'WebPage', 'url': URL + '/' + slug + '-spil'}}
    if url:
        j['url'] = URL + url
    if status:
        j['creativeWorkStatus'] = status
    return j


def main():
    # forsiden
    graf = [ORG_JSON,
            {'@type': 'WebSite', '@id': SITE, 'url': URL + '/', 'name': 'PixelLearning', 'inLanguage': ['da', 'en'], 'publisher': {'@id': ORG}},
            {'@type': 'WebPage', '@id': URL + '/#side', 'url': URL + '/', 'name': FORSIDE_TITEL, 'description': FORSIDE_BESKRIV,
             'inLanguage': 'da', 'isPartOf': {'@id': SITE}, 'about': {'@id': ORG}, 'primaryImageOfPage': URL + '/img/del/forside.jpg'},
            {'@type': 'ItemList', 'name': 'Spil fra PixelLearning', 'itemListElement': [
                {'@type': 'ListItem', 'position': i + 1, 'url': URL + '/' + slug + '-spil', 'name': d[0]} for i, (slug, d) in enumerate(SPIL.items())]},
            {'@type': 'Service', 'name': 'Læringsspil til jeres organisation', 'provider': {'@id': ORG}, 'serviceType': 'Udvikling af læringsspil',
             'description': 'Et lille pixelspil i jeres farver og med jeres indhold. Kører i browseren via et link eller en QR-kode. Ingen app, intet login.',
             'areaServed': 'DK',
             'offers': [{'@type': 'Offer', 'name': 'Spil', 'priceSpecification': {'@type': 'PriceSpecification', 'minPrice': 15000, 'priceCurrency': 'DKK', 'valueAddedTaxIncluded': False}},
                        {'@type': 'Offer', 'name': 'Drift og licens pr. år', 'priceSpecification': {'@type': 'UnitPriceSpecification', 'price': 1999, 'priceCurrency': 'DKK', 'unitText': 'år', 'valueAddedTaxIncluded': False}}]}]
    saet('index.html', FORSIDE_TITEL, URL + '/', FORSIDE_BESKRIV, graf)

    # temasiderne
    for slug, d in SPIL.items():
        fil = slug + '-spil.html'
        side = URL + '/' + slug + '-spil'
        graf = [spil_json(slug, d),
                {'@type': 'WebPage', '@id': side, 'url': side, 'name': d[1] + ' | PixelLearning', 'inLanguage': 'da',
                 'isPartOf': {'@id': SITE}, 'about': {'@id': side + '#spil'}},
                {'@type': 'BreadcrumbList', 'itemListElement': [
                    {'@type': 'ListItem', 'position': 1, 'name': 'PixelLearning', 'item': URL + '/'},
                    {'@type': 'ListItem', 'position': 2, 'name': d[0], 'item': side}]}]
        saet(fil, d[1] + ' | PixelLearning', side, None, graf)

    # korte links: canonical til spillet
    for fil, maal in KORT.items():
        saet(fil, None, URL + maal, None, None, robots=False)

    # spilmapperne
    for slug, d in SPIL.items():
        mappe = d[2]
        if not mappe or not (ROD / mappe.strip('/') / 'index.html').exists():
            continue
        fil = mappe.strip('/') + '/index.html'
        if re.search(r'name="robots" content="noindex', (ROD / fil).read_text(encoding='utf-8')):
            continue   # bevidst noindex (koncept eller prototype): roeres ikke
        saet(fil, None, URL + mappe, MAPPE_BESKRIV.get(mappe.strip('/')),
             [dict(spil_json(slug, d), **{'@id': URL + mappe + '#spil'})])

    # sitemap med sprog og dato
    sider = [('/', True)] + [('/' + s + '-spil', True) for s in SPIL] + \
            [(d[2], False) for d in SPIL.values() if d[2] and (ROD / d[2].strip('/') / 'index.html').exists()
             and not re.search(r'name="robots" content="noindex', (ROD / d[2].strip('/') / 'index.html').read_text(encoding='utf-8'))]
    ud = ['<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
    for sti, to_sprog in sider:
        u = URL + sti
        ud.append('<url><loc>' + u + '</loc><lastmod>' + IDAG + '</lastmod>')
        if to_sprog:
            en = u + '?lang=en'
            ud.append('<xhtml:link rel="alternate" hreflang="da" href="' + u + '"/><xhtml:link rel="alternate" hreflang="en" href="' + en + '"/><xhtml:link rel="alternate" hreflang="x-default" href="' + u + '"/>')
        ud.append('</url>')
        if to_sprog:
            ud.append('<url><loc>' + u.replace('&', '&amp;') + '?lang=en</loc><lastmod>' + IDAG + '</lastmod>'
                      '<xhtml:link rel="alternate" hreflang="da" href="' + u + '"/><xhtml:link rel="alternate" hreflang="en" href="' + u + '?lang=en"/><xhtml:link rel="alternate" hreflang="x-default" href="' + u + '"/></url>')
    ud.append('</urlset>')
    (ROD / 'sitemap.xml').write_text('\n'.join(ud) + '\n', encoding='utf-8')
    print('SEO sat ind i forsiden, %d temasider, %d korte links og spilmapperne. Sitemap: %d adresser.' % (len(SPIL), len(KORT), len(sider) + sum(1 for _, t in sider if t)))


if __name__ == '__main__':
    main()
