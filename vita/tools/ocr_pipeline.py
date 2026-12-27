#!/usr/bin/env python3
"""Page-preserving OCR acquisition. Requires Python 3.10+, PyMuPDF, libtesseract,
Leptonica and traineddata. Output is a REVIEW QUEUE, never a certified edition.

Example:
 python ocr_pipeline.py book.pdf --out review/book --start 9 --end 37 \
   --tessdata /usr/share/tesseract-ocr/5/tessdata --workers 4 --lang srp
 python ocr_pipeline.py book.pdf --out review/book --extract-only
Use a different output directory for a second independent language/model run.
"""
import argparse, ctypes as C, ctypes.util, concurrent.futures as futures
import hashlib, json, os, pathlib, re, time
os.environ["OMP_THREAD_LIMIT"] = "1"
os.environ["OMP_NUM_THREADS"] = "1"

def digest(data): return hashlib.sha256(data).hexdigest()
def atomic(path, data):
    tmp = path.with_suffix(path.suffix + ".tmp")
    tmp.write_bytes(data); tmp.replace(path)
def dump(path, obj):
    atomic(path, (json.dumps(obj, ensure_ascii=False, indent=2)+"\n").encode())
def library(name):
    path = ctypes.util.find_library(name)
    if not path: raise RuntimeError(f"Missing shared library: {name}")
    return C.CDLL(path)
def bind(lib, name, ret, args):
    f = getattr(lib, name); f.restype = ret; f.argtypes = args; return f
def setup(tessdata, lang, psm, dpi):
    global api, T, L, methods, resolution
    T, L = library("tesseract"), library("leptonica")
    P, I = C.c_void_p, C.c_int
    definitions = [
        (T,"TessBaseAPICreate",P,[]),(T,"TessBaseAPIInit3",I,[P,C.c_char_p,C.c_char_p]),
        (T,"TessBaseAPISetPageSegMode",None,[P,I]),(T,"TessBaseAPISetImage2",None,[P,P]),
        (T,"TessBaseAPISetSourceResolution",None,[P,I]),(T,"TessBaseAPIGetUTF8Text",P,[P]),
        (T,"TessBaseAPIMeanTextConf",I,[P]),(T,"TessBaseAPIClear",None,[P]),
        (T,"TessBaseAPIClearAdaptiveClassifier",None,[P]),(T,"TessDeleteText",None,[P]),
        (L,"pixRead",P,[C.c_char_p]),(L,"pixDestroy",None,[C.POINTER(P)])]
    methods = {name:bind(lib,name,ret,args) for lib,name,ret,args in definitions}
    api = methods["TessBaseAPICreate"]()
    if not api or methods["TessBaseAPIInit3"](api,os.fsencode(tessdata),lang.encode()):
        raise RuntimeError("Tesseract initialization failed; check traineddata")
    methods["TessBaseAPISetPageSegMode"](api,psm); resolution=dpi
def recognize(task):
    page, file = task; m = methods
    p = m["pixRead"](os.fsencode(file))
    if not p: raise RuntimeError(f"Cannot read {file}")
    try:
        m["TessBaseAPIClearAdaptiveClassifier"](api)
        m["TessBaseAPISetImage2"](api,p)
        m["TessBaseAPISetSourceResolution"](api,resolution)
        q = m["TessBaseAPIGetUTF8Text"](api)
        if not q: raise RuntimeError(f"No OCR result: page {page}")
        try: data = C.string_at(q)
        finally: m["TessDeleteText"](q)
        return page,data,m["TessBaseAPIMeanTextConf"](api)
    finally:
        m["TessBaseAPIClear"](api)
        v=C.c_void_p(p);m["pixDestroy"](C.byref(v))

def signals(text):
    # Heuristics only, not an accuracy or eligibility score.
    return {"characters":len(text),"words":len(text.split()),
            "replacement_chars":text.count("\ufffd"),
            "digit_in_word":len(re.findall(r"(?<=[А-Яа-яЉЊЂЋЏљњђћџ])[0-9]+(?=[А-Яа-яЉЊЂЋЏљњђћџ])",text)),
            "mixed_script_words":sum(bool(re.search("[A-Za-z]",w)) and bool(re.search("[А-Яа-яЉЊЂЋЏљњђћџ]",w)) for w in text.split())}

def main():
    import fitz
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("pdf",type=pathlib.Path); p.add_argument("--out",type=pathlib.Path,required=True)
    p.add_argument("--start",type=int,default=1); p.add_argument("--end",type=int)
    p.add_argument("--tessdata",type=pathlib.Path); p.add_argument("--lang",default="srp")
    p.add_argument("--workers",type=int,default=4); p.add_argument("--dpi",type=int,default=300)
    p.add_argument("--psm",type=int,default=3);p.add_argument("--extract-only",action="store_true")
    a=p.parse_args(); start=time.monotonic(); out=a.out;out.mkdir(exist_ok=True,parents=True)
    doc=fitz.open(str(a.pdf));end=a.end or len(doc)
    if not 1<=a.start<=end<=len(doc) or a.workers<1 or a.dpi<150:
        p.error("Invalid page range, workers, or dpi")
    cfg={"source_sha256":digest(a.pdf.read_bytes()),"page_range":[a.start,end],
         "lang":a.lang,"psm":a.psm,"dpi":a.dpi,"extract_only":a.extract_only,
         "pymupdf":fitz.VersionBind,"traineddata":{}}
    if not a.extract_only:
        if a.tessdata is None: p.error("--tessdata is required for OCR")
        for lang in a.lang.split("+"):
            cfg["traineddata"][lang]=digest((a.tessdata/(lang+".traineddata")).read_bytes())
        ver=bind(library("tesseract"),"TessVersion",C.c_char_p,[])
        cfg["tesseract"]=ver().decode()
    config=out/"config.json"
    if config.exists() and json.loads(config.read_text())!=cfg:
        raise SystemExit("Existing directory belongs to different source/settings; choose another --out.")
    dump(config,cfg)
    tasks=[];rows={}
    for n in range(a.start,end+1):
        page=doc[n-1];stem=f"{n:05d}"
        embedded=page.get_text(sort=True)
        atomic(out/(stem+".embedded.txt"),embedded.encode())
        row={"pdf_page":n,"embedded":signals(embedded),"status":"needs_review"}
        if not a.extract_only:
            img=out/(stem+".png"); result=out/(stem+".ocr.txt"); stats=out/(stem+".ocr.json")
            if result.exists() and stats.exists():
                saved=json.loads(stats.read_text())
                if saved.get("sha256")==digest(result.read_bytes()):
                    row["ocr"]=saved; rows[n]=row;continue
            if not img.exists():
                page.get_pixmap(dpi=a.dpi,colorspace=fitz.csGRAY,alpha=False).save(str(img))
            tasks.append((n,str(img)))
        rows[n]=row
    if tasks:
        with futures.ProcessPoolExecutor(max_workers=min(a.workers,len(tasks)),initializer=setup,
          initargs=(str(a.tessdata.resolve()),a.lang,a.psm,a.dpi)) as pool:
            for n,data,conf in pool.map(recognize,tasks):
                stem=f"{n:05d}";text=data.decode("utf-8")
                stats={"sha256":digest(data),"mean_confidence":conf,**signals(text)}
                atomic(out/(stem+".ocr.txt"),data); dump(out/(stem+".ocr.json"),stats)
                rows[n]["ocr"]=stats
    dump(out/"review.json",{"config":cfg,"seconds":time.monotonic()-start,
        "page_count":len(rows),"workers":a.workers,"publication_ready":False,
        "pages":[rows[n] for n in sorted(rows)]})
    print(f"{len(rows)} pages staged in {time.monotonic()-start:.2f}s. Human quality and rights review required.")
if __name__=="__main__": main()
