"""Reproducible text-only Bengali EPUB 3 reading editions."""
import sys, json, zipfile
from xml.etree import ElementTree
from html import escape as e
for year, rows in json.load(sys.stdin.buffer).items():
    title = 'জিয়ার দৃষ্টিতে · '+year.translate(str.maketrans('0123456789','০১২৩৪৫৬৭৮৯'))
    path = 'public/annual/'+year+'.epub'
    with zipfile.ZipFile(path,'w') as z:
        def put(name,body):
            if name!='mimetype':
                ElementTree.fromstring(body)
            z.writestr(zipfile.ZipInfo(name),body.encode(),compress_type=0 if name=='mimetype' else 8)
        def page(label,body):
            return f'<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="bn"><head><title>{e(label)}</title><style>body{{line-height:1.7}}</style></head><body>{body}</body></html>'
        put('mimetype','application/epub+zip')
        put('META-INF/container.xml','<container xmlns="urn:oasis:names:tc:opendocument:xmlns:container" version="1.0"><rootfiles><rootfile full-path="book.opf" media-type="application/oebps-package+xml"/></rootfiles></container>')
        toc=manifest=spine=''
        for i,a in enumerate(rows):
            t=e(a['title'])
            toc+=f'<li><a href="w{i}.xhtml">{t}</a></li>'
            manifest+=f'<item id="w{i}" href="w{i}.xhtml" media-type="application/xhtml+xml"/>'
            spine+=f'<itemref idref="w{i}"/>'
            body=f'<h1>{t}</h1><p>{e(a["credit"])}</p>'
            for s in a['body']:
                if s.get('heading'):
                    body+='<h2>'+e(s['heading'])+'</h2>'
                body+=''.join('<p>'+e(p)+'</p>' for p in s['paragraphs'])
            put(f'w{i}.xhtml',page(a['title'],body+'<a href="'+e(a['url'])+'">আর্কাইভে পড়ুন</a>'))
        put('nav.xhtml',page(title,f'<h1>{title}</h1><p>জিয়াউদ্দীন আহমেদ</p><nav epub:type="toc"><h2>সূচিপত্র</h2><ol>{toc}</ol></nav>'))
        put('book.opf',f'<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="uid"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="uid">https://zeauddinahmed.com/annual/{year}.epub</dc:identifier><dc:title>{title}</dc:title><dc:creator>জিয়াউদ্দীন আহমেদ</dc:creator><dc:language>bn</dc:language><meta property="dcterms:modified">2026-12-23T00:00:00Z</meta></metadata><manifest><item id="nav" href="nav.xhtml" properties="nav" media-type="application/xhtml+xml"/>{manifest}</manifest><spine><itemref idref="nav"/>{spine}</spine></package>')
    with zipfile.ZipFile(path) as z:
        assert not z.testzip() and len(z.namelist())==len(rows)+4
    print(year,len(rows))
