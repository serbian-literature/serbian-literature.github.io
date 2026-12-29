#!/usr/bin/env python3
"""Correct missing licence headers in previously published TEI P5 1.0 crosswalks.

Usage: python correct-release.py input.zip output.zip
Requires Python 3 and lxml. Works with the original public or Fabula release.
This script changes metadata only. It retains all original ELTeC XML files,
transcriptions, translations, catalogue identifiers and text hashes.
"""
import sys,zipfile,json,hashlib,csv,io,re
from pathlib import Path
from lxml import etree
NS='{http://www.tei-c.org/ns/1.0}'
XML='{http://www.w3.org/XML/1998/namespace}'
sha=lambda b:hashlib.sha256(b).hexdigest()
EXPECTED_SCHEMA='b0f115095ead2ccc6933aa3365c6f4a82cba3b2ec7eee7f76bb616d7a63b7e48'
BASES={'efaf27d7f552df46f269752a4dbf0302c2740e88111efd0ac6956fee89d63766','fc1ea5d9bb76b235277ba8f00f4a6a4bca7130278939dd49fb2815bb0f5eb284'}
LICENSE_URL='https://creativecommons.org/licenses/by/4.0/'
EVIDENCE_URL='https://jerteh.github.io/srpELTeC/'
ISSUE_IDS={'SRP18680','SRP18691','SRP18741','SRP18793','SRP18882','SRP18883','SRP18935','SRP18966','SRP19063','SRP19080','SRP19102','SRP19203','SRP18781','SRP18801','SRP18811','SRP18822','SRP18931','SRP19020','SRP1918a','SRP19191'}
if len(sys.argv)!=3:sys.exit(__doc__)
src,dst=map(Path,sys.argv[1:])
assert src.resolve()!=dst.resolve() and not dst.exists(),'Use a new output path.'
assert sha(src.read_bytes()) in BASES,'Input must be unmodified v1.0 public or Fabula ZIP.'
with zipfile.ZipFile(src) as z:
 schema_raw=z.read('schema/tei_all.rng');assert sha(schema_raw)==EXPECTED_SCHEMA
 schema=etree.RelaxNG(etree.fromstring(schema_raw))
 rows=json.loads(z.read('manifest.json')); patches={}; corrections=[]
 for r in rows:
  if r['section']!='fabula' or r['work_id'] not in ISSUE_IDS or r['kind']!='original':continue
  p=r['path']; raw=z.read(p);assert sha(raw)==r['xml_sha256']
  assert r['license']=='CC BY 4.0' and r['license_url']==LICENSE_URL and r['original_eltec_file']
  original=z.read(r['original_eltec_file']);assert sha(original)==r['source_payload_sha256']
  x=etree.fromstring(raw);pub=x.find('.//'+NS+'publicationStmt')
  assert pub is not None and pub.find(NS+'availability') is None
  # Match only the publication statement's final closing marker, keeping all
  # original body text and whitespace, namespaces and TEI header tags intact.
  old=b'</publicationStmt>'
  addition=('<availability><p>Licence of the ELTeC edition: CC BY 4.0. The original ELTeC contributors and source editions are credited in this header. This additional licence statement is a metadata correction; the TEI text is unmodified. See <ref target="'+EVIDENCE_URL+'">SrpELTeC project</ref>.</p><licence target="'+LICENSE_URL+'">CC BY 4.0</licence></availability>').encode()
  assert raw.count(old)==1
  # publicationStmt has an empty p (ELTeC placeholder). The TEI P5
  # publicationStmt alternates between prose and structured content.
  # Replace empty p with availability rather than mixing both models.
  pattern=rb'<publicationStmt>\s*(<p(?:\s*/>|>.*?</p>))\s*</publicationStmt>'
  fixed,n=re.subn(pattern,lambda m:'<publicationStmt><publisher>Serbian Literature — curated public TEI P5 distribution</publisher>'.encode('utf-8')+addition.replace(b'<availability>',b'<availability>'+m.group(1),1)+old,raw,count=1,flags=re.S)
  assert n==1
  y=etree.fromstring(fixed);schema.assertValid(y)
  assert etree.tostring(x.find(NS+'text'),method='c14n')==etree.tostring(y.find(NS+'text'),method='c14n')
  assert x.get(XML+'id')==y.get(XML+'id')
  assert sorted(t.get(XML+'id') for t in x.iter() if t.get(XML+'id'))==sorted(t.get(XML+'id') for t in y.iter() if t.get(XML+'id'))
  previous=r['xml_sha256']; r['xml_sha256']=sha(fixed); patches[p]=fixed
  corrections.append({'path':p,'work_id':r['work_id'],'version_id':r['version_id'],'old_xml_sha256':previous,'new_xml_sha256':r['xml_sha256'],'unchanged_text_sha256':r['text_sha256'],'unchanged_source_payload_sha256':r['source_payload_sha256']})
 assert len(corrections)==20
 patches['manifest.json']=(json.dumps(rows,ensure_ascii=False,separators=(',',':'))+'\n').encode()
 out=io.StringIO();writer=csv.DictWriter(out,fieldnames=list(rows[0]),delimiter='\t');writer.writeheader();writer.writerows(rows);patches['manifest.tsv']=out.getvalue().encode()
 val=json.loads(z.read('validation.json'));val['licence_header_corrections']=20;val['corrected_xml_p5']='validated; all text and original XML payloads unchanged';patches['validation.json']=(json.dumps(val,separators=(',',':'))+'\n').encode()
 patches['README.txt']=z.read('README.txt')+b'\nERRATUM 2026-12-29: 20 ELTeC P5 crosswalk XML headers gained the missing CC BY 4.0 availability statement. Original ELTeC files and all body text remain unchanged. See header-erratum.json.\n'
 patches['header-erratum.json']=(json.dumps({'date':'2026-12-29','evidence':EVIDENCE_URL,'base_zip_sha256':sha(src.read_bytes()),'changes':corrections},indent=2)+'\n').encode()
 with zipfile.ZipFile(dst,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=6) as o:
  for info in z.infolist():o.writestr(info,patches.pop(info.filename,z.read(info.filename)))
  for p,b in patches.items():o.writestr(p,b)
with zipfile.ZipFile(dst) as z:assert z.testzip() is None
print('Corrected 20 metadata headers; XML bodies and IDs unchanged.')
print('Output SHA-256:',sha(dst.read_bytes()))
