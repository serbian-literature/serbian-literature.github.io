# Zajednički tekstološki karton (1.1)

Centralna komponenta za sve odeljke Serbian Literature. GitHub Pages je statičan; obrazac koristi samo stvarni konfigurisani servis. Bez aktivirane i potvrđene krajnje adrese slanje ostaje nedostupno, a unos se ne briše. Ne objavljivati email primaoca ni privatne ključeve. `config.json` može sadržati samo javni URL potvrđenog servisa i polje `enabled`.

## Ugradnja

Učitajte `/philology/card.css` i `/philology/card.js`. U posebnom kontejneru ispod naslova i autora dela pozovite `Philology.mount(container, record, {lang, view, translationId, anchor, permalink})`. `record` prati `schema.json`; `lang` je `sr-Cyrl`, `sr-Latn` ili `en`. Metapodaci mogu biti običan string ili lokalizovan objekat sa ovim jezičkim ključevima. `view` je `original` ili `translation`. `anchor` i `permalink` mogu biti stringovi ili funkcije `(selectionNode, selectionText) => ...` koje vraćaju tačnu adresu. Ista stranica može montažom više kartona prikazati više svedočanstava; promene UI-a nemaju uticaj na verziju teksta.

- `Philology.status(record)` konzervativno vraća dostupnost, potpunost, nivo provere, status prevoda, pravopis i dostupan snimak. Bez dokumentovanog metoda i utvrđene verzije nema stepena I. Stepeni II–IV zahtevaju dokaz vezan za identičnu verziju i izvor; III–IV zahtevaju imenovanog pregledavača i odobrenje. Automatska funkcija nikada ne stvara stručnu potvrdu.
- `Philology.mount` može izračunati ISO SHA-256 identifikator iz dostavljenog tačnog UTF-8 teksta (`record.text`); ne izračunava iz naslova, sažetka ili normalizovane kopije.
- `Philology.tei(record)` daje strukturirani TEI sa izvorom i stvarnim dostupnim tekstom, odnosno eksplicitnim označavanjem nedostupnog teksta. Dugme TEI proverava dostupni lokalni `textURL` prema SHA-256 verziji pre uključivanja teksta u izvoz. Izvorni TXT nije prepisan.
- `record.translations` čuva poseban normalizovani zapis po verziji prevoda, označava ljudski, mašinski ili kombinovani nastanak (`translationOrigin`, `human|machine|mixed|unknown`), pregled (`translationReview`, `partial|full|peer|unknown`) i konkretnu povezanost sa izvornikom (`originalVersion` odnosno `sourceVersionId`). Polje `needsRecheck` označava potrebu ponovnog pregleda prevoda.
- `record.versions[]` ima sopstveni `versionId`, `date`, trajni `url` i dokumentovani razlog/intervenciju. Prethodne ocene nisu nasledne.

## Prijava greške

Obrazac šalje JSON na konfigurisani endpoint, sa tačnim predmetom, lokalizovanim identitetom, mestom u tekstu, označenim tekstom, adresama izvora i zapisa, opisom i opcionim predlogom. `email` je opcioni Reply-To, `_gotcha` je honeypot; PID prijave služi za duplikate. Obrazac ne briše podatke pri neuspehu, ne menja tekst i ne potvrđuje uspeh bez eksplicitnog prihvatanja servisa (`ok`, `success` ili `accepted`). Servis mora svojim podešavanjima nametnuti fiksnog primaoca, validaciju i zaštitu od spama. Test primljenog mejla je zaseban korak.

## Izvori podataka i direktne veze

`/philology/#stilus/<id>` otvara normalizovan zapis na osnovu identifikatora iz `/stilus/data/philology.json`. Drugi odeljci montiraju komponentu u odgovarajućim čitaonicama; ne preuzimaju podatke od drugih odeljaka na osnovu sličnosti imena ili naslova.
