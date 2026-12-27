#!/usr/bin/env python3
"""Page-preserving OCR acquisition. Requires Python 3.10+, PyMuPDF, libtesseract,
Leptonica and traineddata. Output is a REVIEW QUEUE, never a certified edition.

Example:
 python ocr_pipeline.py book.pdf --out review/book --start 9 --end 37 \
   --tessdata /usr/share/tesseract-ocr/5/tessdata --workers 8 --lang srp --dotproduct avx2
 python ocr_pipeline.py book.pdf --out review/book --extract-only
Use a different output directory for a second independent language/model run.
AVX2 is opt-in; select only on a supported CPU and validate on representative pages.
--keep-images retains 300 dpi PNGs for review; otherwise the identical full-resolution
grayscale render is passed in memory. The original PDF and page IDs remain authoritative.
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
def setup(tessdata, lang, psm, dpi, pdf=None):
    global api, T, L, methods, resolution, worker_doc, actual_dispatch
    T, L = library("tesseract"), library("leptonica")
    P, I = C.c_void_p, C.c_int
    definitions = [
        (T,"TessBaseAPICreate",P,[]),(T,"TessBaseAPIInit3",I,[P,C.c_char_p,C.c_char_p]),
        (T,"TessBaseAPISetPageSegMode",None,[P,I]),(T,"TessBaseAPISetImage2",None,[P,P]),
        (T,"TessBaseAPISetImage",None,[P,C.c_char_p,I,I,I,I]),
        (T,"TessBaseAPISetSourceResolution",None,[P,I]),(T,"TessBaseAPIGetUTF8Text",P,[P]),
        (T,"TessBaseAPIMeanTextConf",I,[P]),(T,"TessBaseAPIClear",None,[P]),
        (T,"TessBaseAPIGetStringVariable",C.c_char_p,[P,C.c_char_p]),
        (T,"TessBaseAPIClearAdaptiveClassifier",None,[P]),(T,"TessDeleteText",None,[P]),
        (L,"pixRead",P,[C.c_char_p]),(L,"pixDestroy",None,[C.POINTER(P)])]
    methods = {name:bind(lib,name,ret,args) for lib,name,ret,args in definitions}
    api = methods["TessBaseAPICreate"]()
    if not api or methods["TessBaseAPIInit3"](api,os.fsencode(tessdata),lang.encode()):
        raise RuntimeError("Tesseract initialization failed; check traineddata")
    methods["TessBaseAPISetPageSegMode"](api,psm); resolution=dpi
    actual_dispatch=(methods["TessBaseAPIGetStringVariable"](api,b"dotproduct") or b"unknown").decode()
    requested=os.environ.get("DOTPRODUCT","auto")
    if requested!="auto" and actual_dispatch!=requested:
        raise RuntimeError(f"Requested {requested}, Tesseract selected {actual_dispatch}. Use --dotproduct auto.")
    worker_doc=None
    if pdf is not None:
        import fitz
        worker_doc=fitz.open(pdf)
def recognize(task):
    """Render and OCR in the same worker, with no PNG encode/decode by default."""
    page, file, keep = task; m = methods
    pix=None; raw=None; p=None; pixels=None
    try:
        m["TessBaseAPIClearAdaptiveClassifier"](api)
        if worker_doc is not None:
            import fitz
            pix=worker_doc[page-1].get_pixmap(dpi=resolution,colorspace=fitz.csGRAY,alpha=False)
            raw=pix.samples
            pixels=digest(raw)
            if keep:
                pix.save(file)
            m["TessBaseAPISetImage"](api,raw,pix.width,pix.height,pix.n,pix.stride)
        else:
            p=m["pixRead"](os.fsencode(file))
            if not p: raise RuntimeError(f"Cannot read {file}")
            m["TessBaseAPISetImage2"](api,p)
        m["TessBaseAPISetSourceResolution"](api,resolution)
        q=m["TessBaseAPIGetUTF8Text"](api)
        if not q: raise RuntimeError(f"No OCR result: page {page}")
        try: data=C.string_at(q)
        finally: m["TessDeleteText"](q)
        return page,data,m["TessBaseAPIMeanTextConf"](api),pixels,actual_dispatch
    finally:
        m["TessBaseAPIClear"](api)
        if p:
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
    p.add_argument("--workers",type=int,default=min(8,os.cpu_count() or 1)); p.add_argument("--dpi",type=int,default=300)
    p.add_argument("--psm",type=int,default=3);p.add_argument("--extract-only",action="store_true")
    p.add_argument("--dotproduct",choices=["auto","avx2","sse","avx","fma","generic"],default="auto")
    p.add_argument("--keep-images",action="store_true")
    a=p.parse_args(); start=time.monotonic();
    # Set dispatch before loading libtesseract (and before worker processes fork).
    os.environ["DOTPRODUCT"]=a.dotproduct; out=a.out;out.mkdir(exist_ok=True,parents=True)
    doc=fitz.open(str(a.pdf));end=a.end or len(doc)
    if not 1<=a.start<=end<=len(doc) or a.workers<1 or a.dpi<150:
        p.error("Invalid page range, workers, or dpi")
    cfg={"source_sha256":digest(a.pdf.read_bytes()),"page_range":[a.start,end],
         "lang":a.lang,"psm":a.psm,"dpi":a.dpi,"extract_only":a.extract_only,
         "pymupdf":fitz.VersionBind,"traineddata":{},"dotproduct":a.dotproduct,
         "raster":"full-resolution grayscale in memory","retain_png":a.keep_images}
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
            tasks.append((n,str(img),a.keep_images))
        rows[n]=row
    if tasks:
        with futures.ProcessPoolExecutor(max_workers=min(a.workers,len(tasks)),initializer=setup,
          initargs=(str(a.tessdata.resolve()),a.lang,a.psm,a.dpi,str(a.pdf.resolve()))) as pool:
            pending=[pool.submit(recognize,task) for task in tasks]
            for result in futures.as_completed(pending):
                n,data,conf,pixels,actual_dispatch=result.result()
                stem=f"{n:05d}";text=data.decode("utf-8")
                stats={"sha256":digest(data),"pixels_sha256":pixels,"actual_dotproduct":actual_dispatch,"mean_confidence":conf,**signals(text)}
                atomic(out/(stem+".ocr.txt"),data); dump(out/(stem+".ocr.json"),stats)
                rows[n]["ocr"]=stats
    dump(out/"review.json",{"config":cfg,"seconds":time.monotonic()-start,
        "page_count":len(rows),"newly_recognized_pages":len(tasks),
        "reused_ocr_pages":0 if a.extract_only else len(rows)-len(tasks),
        "workers":a.workers,"publication_ready":False,
        "pages":[rows[n] for n in sorted(rows)]})
    print(f"{len(rows)} pages staged in {time.monotonic()-start:.2f}s. Human quality and rights review required.")
if __name__=="__main__": main()
