#!/usr/bin/env python3
"""Reproducible OCR-only timing on identical PDF page rasters.

Example:
  python ocr_benchmark.py solun.pdf --start 8 --end 15 --psm 6 \
    --tessdata /path/to/fast --workers 8 --dotproduct avx2 --repeat 3 --report report.json
Timing excludes common rendering; optimized implementation includes worker/model
startup. Byte equality is stronger than normalized text equality, but says
nothing about the original OCR's accuracy. No publication is performed.
"""
import argparse, concurrent.futures as cf, hashlib, json, os, pathlib, platform
import shutil, statistics, subprocess, tempfile, time

def sha(data): return hashlib.sha256(data).hexdigest()
def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("pdf",type=pathlib.Path);p.add_argument("--start",type=int,required=True)
    p.add_argument("--end",type=int,required=True);p.add_argument("--psm",type=int,default=6)
    p.add_argument("--tessdata",type=pathlib.Path,required=True)
    p.add_argument("--lang",default="srp");p.add_argument("--workers",type=int,default=8)
    p.add_argument("--repeat",type=int,default=3);p.add_argument("--dotproduct",default="avx2",choices=["avx2","auto","avx","sse","fma","generic"])
    p.add_argument("--report",type=pathlib.Path,required=True);a=p.parse_args()
    if a.repeat<1 or a.workers<1:p.error("Invalid repeats or workers")
    import fitz
    from ocr_pipeline import setup, recognize
    cli=shutil.which("tesseract")
    if cli is None:raise SystemExit("Tesseract CLI is required")
    model=str(a.tessdata.resolve())
    with tempfile.TemporaryDirectory("vita-benchmark-") as folder:
        with fitz.open(a.pdf) as doc:
            if not 1<=a.start<=a.end<=len(doc):p.error("Invalid page interval")
            files=[]
            for n in range(a.start,a.end+1):
                f=pathlib.Path(folder)/f"{n:05}.png"
                doc[n-1].get_pixmap(dpi=300,colorspace=fitz.csGRAY,alpha=False).save(f)
                files.append(f)
        # Reproduce original reference: sequential CLI, at most 4 OpenMP threads.
        e={**os.environ,"OMP_THREAD_LIMIT":"4"};e.pop("OMP_NUM_THREADS",None);e.pop("DOTPRODUCT",None)
        def base():
            t=time.monotonic()
            r=[subprocess.run([cli,str(f),"stdout","--tessdata-dir",model,"-l",a.lang,"--psm",str(a.psm)],
                    env=e,capture_output=True,check=True).stdout for f in files]
            return time.monotonic()-t,r
        baseline_s,ref=base()
        os.environ["OMP_THREAD_LIMIT"]="1";os.environ["OMP_NUM_THREADS"]="1";os.environ["DOTPRODUCT"]=a.dotproduct
        rows=[]
        for i in range(a.repeat):
            t=time.monotonic()
            with cf.ProcessPoolExecutor(max_workers=min(a.workers,len(files)),initializer=setup,
                    initargs=(model,a.lang,a.psm,300,None)) as pool:
                r=list(pool.map(recognize,[(n,str(f),False) for n,f in zip(range(a.start,a.end+1),files)]))
            elapsed=time.monotonic()-t;out=[x[1] for x in r]
            rows.append({"trial":i+1,"seconds":elapsed,"speedup":baseline_s/elapsed,
                "identical_pages":sum(x==y for x,y in zip(ref,out)),
                "sha256":sha(b"".join(out)),"actual_dotproduct":sorted(set(x[4] for x in r))})
        report={"source_sha256":sha(a.pdf.read_bytes()),"page_range":[a.start,a.end],
            "input_png_sha256":[sha(f.read_bytes()) for f in files],
            "model_sha256":{lang:sha((a.tessdata/(lang+".traineddata")).read_bytes()) for lang in a.lang.split("+")},
            "dpi":300,"psm":a.psm,"lang":a.lang,"workers":a.workers,"cpu_count":os.cpu_count(),
            "platform":platform.platform(),"tesseract":subprocess.check_output([cli,"--version"],stderr=subprocess.STDOUT).decode().splitlines()[0],
            "baseline_seconds":baseline_s,"baseline_sha256":sha(b"".join(ref)),
            "trials":rows,"median_seconds":statistics.median(x["seconds"] for x in rows),
            "median_speedup":baseline_s/statistics.median(x["seconds"] for x in rows),
            "all_byte_identical":all(x["identical_pages"]==len(files) for x in rows)}
    a.report.parent.mkdir(parents=True,exist_ok=True)
    a.report.write_text(json.dumps(report,indent=2)+"\n");print(json.dumps(report,indent=2))
if __name__=="__main__":main()
