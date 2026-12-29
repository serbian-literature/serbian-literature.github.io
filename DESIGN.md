# Zajednički vizuelni šablon / Shared visual template

**Referenca:** [Theoria](https://serbian-literature.github.io/theoria/). Ovo je standard rasporeda za sve odeljke Serbian Literature; sadržaj, identitet i podaci se razlikuju, ali osnovna navigacija i interakcije ne.

## Zaglavlje

- Povratak „← Српска књижевност“ / „← Srpska književnost“ / „← Serbian Literature“ je u zasebnom gornjem redu, na istom mestu na svim stranicama, neposredno iznad reda sa logotipom, menijem i jezicima. Redovi su ravnopravni, ne ugnježdeni u različite kontejnere.
- Širina oba reda: `min(90%, 1190px)`; na telefonu `min(88%, 1190px)`. Povratak ostaje vidljiv i na uskim ekranima.
- Srpski ćirilični i latinični izbori su jedna grupa; English je vizuelno odvojen. Ćirilica je podrazumevana.
- Pretraga je pretposlednja, O projektu poslednji, kada su ove stranice predviđene. Stilus nema zasebnu Pretragu, Podatke ili čuvanje.
- Početna stranica je nezavisna od pojedinačne zbirke. Padajući meni ima jasne nazive, smirene indikatore, radi tastaturom i dodirom.

```html
<header>
  <div class="wrap portal-return"><a href="https://serbian-literature.github.io/">← Српска књижевност</a></div>
  <div class="wrap row">
    <!-- Logotip · navigacija · jezičke komande; lokalizovano -->
  </div>
</header>
```

```css
.wrap { width: min(90%,1190px); margin-inline:auto; }
header .portal-return { padding-top:.42rem; padding-bottom:.12rem; line-height:1.2; }
header .portal-return a { font-size:.73rem; font-weight:500; color:var(--muted); text-decoration:none; }
header .portal-return a:hover,
header .portal-return a:focus-visible { color:var(--accent); text-decoration:underline; text-underline-offset:3px; }
@media (max-width:680px) {
  .wrap { width:min(88%,1190px); }
  header .portal-return { padding-top:.35rem; padding-bottom:.1rem; }
  header .portal-return a { font-size:.7rem; }
}
```

## Katalozi i registri

- **Sortiranje je uvek desno.** Na uskom ekranu može preći u novi red, ali ostaje poravnato desno. Opcije se prikazuju u padajućem meniju; smer sortiranja se menja posebnom susednom komandom unutar iste celine. Ne stavljati kontrolu sortiranja levo niti razdvajati strelice od nje.
- Pretraga prati širinu reda. Filteri su ravnomerno raspoređeni i imaju jasne oznake; ne spajati različite tipologije u jedan filter.
- Kartice sadržaja imaju vizuelnu hijerarhiju (naslov, autor ili izvor, detalji) i jasnu celokupnu klikabilnu površinu. Otvaranje dela/pisma/pesme/pripovetke iz rezultata otvara novi tab; unutrašnja navigacija ne.
- Posebne kategorije ili žanrovi prikazuju se kao dosledne kartice sa blagim selektovanim stanjem. Višestruki izbor je omogućen gde statistička analiza zahteva zajedničko računanje.
- O projektu i registri slede Theoria raspored; citirani izvori su uz odgovarajuće podatke. Slike su stvarne, istorijske i imaju naveden izvor. Bez generisanih umetničkih radova.

## Identitet odeljaka

Theoria — zelena; Gens — crvena; Stilus — žuta/zlatna; Poesia — plava; Acta — crna, pisaća mašina; Rhythmus — narandžasta; Epistulae — šljiva. Koristiti suptilne akcente, odgovarajuća umetnička dela i naslovne fontove sa ispravnom srpskom ćirilicom, bez promene zajedničkog rasporeda.

## Provera pre objave

Proveriti oba pisma i English, desktop i uzak prikaz, povratak na glavni sajt na istom mestu, sortiranje desno, pristupačnost menija, tačne izvore i broj stvarnih zapisa. Proveriti stvarnu objavu na GitHub Pages.


### Veza O prevođenju / About translation
U svim odeljcima učitati zajednički `/translation-link.css?v=1`. Veza uz potvrđeno poreklo mašinskog prevoda, na početnoj i O projektu prikazuje se kao kratka naglašena oznaka u boji odeljka, s belim slovima i ikonom spoljne veze. Otvara se u novom tabu; jezik se prenosi parametrom `lang`. Koristiti postojeće klase `translation-guide` (Theoria), `about-translation-link` (Gens), `ep-translation-link` (Epistulae); za nove odeljke postaviti `--translation-guide-accent` na dovoljno taman ton njihove identitetske boje. Ne označavati ljudske ili prevode nepoznatog porekla kao mašinske.
