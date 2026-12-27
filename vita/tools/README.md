# VITA — pribavljanje tekstova i kontrola OCR-a

1. Traži proverena izdanja u javnom domenu i čitljive TXT/HTML/TEI izvore.
2. Ako postoji PDF, izdvoj njegov tekst po strani: `python ocr_pipeline.py book.pdf --out review/edition --extract-only`.
3. Sken ili nepouzdan sloj prepoznaj paralelno, po stranama: `python ocr_pipeline.py book.pdf --out review/edition-ocr --tessdata /path/to/tessdata --workers 4 --lang srp`. Potreban je PyMuPDF, Tesseract i Leptonica; za drugi jezik ili model koristi drugi izlazni direktorijum. Ponovljeni poziv bez izmena koristi sačuvane OCR rezultate; promena izvora ili parametara zahteva novi direktorijum.
4. Uporedi sa drugim modelom i ručno prepisanim reprezentativnim uzorkom. Proveri redosled strana, završetak, fusnote, višejezične citate, sopstvena imena i razlike među modelima. Pragovi i pouzdanost OCR modela nisu zamena za pregled. Ne modernizuj jezik i ne dopunjavaj nedostajuće stranice.
5. Objava je odvojeni urednički postupak; skripta nikada ne menja katalog, ne prikriva greške i ne odobrava publikovanje. Čitljiv radni prepis mora biti označen kao takav. Potpuno sravnjen prepis zahteva proveru sa izdanjem.

Merenje i izvori: `ocr-benchmark-2026-12-27.json`, `acquisition-2026-12-27.json`. Za Pisma iz Indije vidi `indija-review.json`. Test brzine je na istih osam prethodno renderovanih stranica, a ne na celom procesu od pronalaženja do filološke provere.
