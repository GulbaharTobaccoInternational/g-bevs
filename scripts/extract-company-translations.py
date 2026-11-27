"""Read-only extraction of company sources, including canonical and widget values."""
import json
import re
import xml.etree.ElementTree as ET
from pathlib import Path
from zipfile import ZipFile
from pypdf import PdfReader

PDF = Path('/Users/marketing/Downloads/GGT files/GGT G-Bevs Website Fillable aug 19.pdf')
PPTX = Path('/Users/marketing/Downloads/GGT files/Chill up Website Translation 17 sep 26.pptx')
out = {'pdf': {'path': str(PDF), 'fields': [], 'pages': []}, 'powerpoint': {'path': str(PPTX), 'slides': []}}
reader = PdfReader(PDF)
fields = reader.get_fields() or {}
for name, field in fields.items():
    out['pdf']['fields'].append({'name': name, 'fieldName': str(field.get('/T', '')), 'mappingName': str(field.get('/TM', '')), 'value': str(field.get('/V', '')), 'type': str(field.get('/FT', ''))})
for i, page in enumerate(reader.pages, 1):
    widgets = []
    for ref in page.get('/Annots', []):
        obj = ref.get_object()
        if obj.get('/Subtype') != '/Widget':
            continue
        chain = [obj]
        while chain[-1].get('/Parent'):
            chain.append(chain[-1]['/Parent'].get_object())
        def inherited(k):
            return next((p[k] for p in chain if k in p), '')
        name = '.'.join(str(p['/T']) for p in reversed(chain) if '/T' in p)
        value = str(inherited('/V'))
        # pypdf keys this PDF by /TM (mapping name), while visible field names use /T.
        mapping_name = str(inherited('/TM'))
        canonical_field = fields.get(mapping_name, fields.get(name, {}))
        canonical = str(canonical_field.get('/V', ''))
        widgets.append({'name': name, 'mappingName': mapping_name, 'value': value, 'canonicalValue': canonical, 'agreesWithCanonical': value == canonical, 'rect': [float(v) for v in obj.get('/Rect', [])], 'hasAppearance': bool(obj.get('/AP'))})
    out['pdf']['pages'].append({'page': i, 'text': page.extract_text() or '', 'widgets': widgets})
ns = {'a': 'http://schemas.openxmlformats.org/drawingml/2006/main', 'p': 'http://schemas.openxmlformats.org/presentationml/2006/main'}
with ZipFile(PPTX) as z:
    slides = sorted((n for n in z.namelist() if re.match(r'ppt/slides/slide\d+\.xml$', n)), key=lambda n: int(re.search(r'(\d+)\.xml', n)[1]))
    for index, filename in enumerate(slides, 1):
        xml = ET.fromstring(z.read(filename))
        paragraphs = [''.join(p.itertext()) for p in []]
        shapes = []
        for shape in xml.findall('.//p:sp', ns):
            paragraphs = [''.join(p.findtext('a:t', default='', namespaces=ns) for p in para.findall('a:r', ns)) for para in shape.findall('.//a:p', ns)]
            text = '\n'.join(p for p in paragraphs if p)
            if text:
                props = shape.find('p:nvSpPr/p:cNvPr', ns)
                shapes.append({'name': props.get('name', '') if props is not None else '', 'text': text})
        out['powerpoint']['slides'].append({'slide': index, 'shapes': shapes})
out['powerpoint']['slides'][0]['embeddedArtworkText'] = 'GULBAHAR GENERAL TRADING LTD; BEVERAGES; LIVE CHILL; Sippy Juices; Soft Drinks; Energy Drinks. Packaging lettering is physical-product artwork.'
out['powerpoint']['slides'][1]['embeddedArtworkText'] = 'THE CHILL UP MOMENT\nMade for your family. Made for your guests. Made for you.\nFOR EVERY GATHERING\nEid, a wedding, or a simple evening at home. Chill Up belongs on every table.\nFRESH TO THE LAST SIP\nCrisp lemon-lime taste that stays fresh from the first sip to the last drop.\nCOOL IN THE HEAT\nAfter a long, hot day, nothing cools you down like an ice-cold Chill Up.\nBETTER TOGETHER\nFamily, friends and honored guests. Share a Chill Up and make the moment one to remember.\nLIVE EVERY MOMENT. CHILL UP.'
for index in [2,3]:
    out['powerpoint']['slides'][index]['visualReviewNote'] = 'Translated editable text overlays English artwork. Some English headings/signoff remain baked into the slide image; they are not translated source text.'
Path('docs/translations').mkdir(parents=True, exist_ok=True)
Path('docs/translations/company-source.json').write_text(json.dumps(out, ensure_ascii=False, indent=2))
print(json.dumps({'pdfPages': len(reader.pages), 'canonicalFields': len(fields), 'widgetFields': sum(len(p['widgets']) for p in out['pdf']['pages']), 'nonemptyValues': sum(bool(f['value']) for f in out['pdf']['fields']), 'slides': len(out['powerpoint']['slides'])}))
