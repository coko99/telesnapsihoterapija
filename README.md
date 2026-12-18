# Telesna psihoterapija

Sajt prakse telesne psihoterapije u Beogradu, na Zvezdari, i zaštićeni editor u kome se stranice, meni, prevodi i podešavanja čuvaju u fajlovima. Nema baze ni Supabase-a. Objava iz editora, kada su GitHub i Vercel povezani, pravi commit u privatni repozitorijum i time pokreće novi build.

Javni sajt je na srpskom, latinica. Engleska verzija je na `/en`.

## Lokalno pokretanje

Potrebni su Node.js 22 i npm.

```bash
npm install
cp .env.example .env.local
```

U `.env.local` upišite `ADMIN_PASSWORD` i `SESSION_SECRET` (najmanje 16 znakova). Za lokalnu probu forme možete staviti `EMAIL_DELIVERY=mock`. To ne šalje mejl i ne upisuje sadržaj upita.

```bash
npm run dev
```

Sajt je na [http://127.0.0.1:3457](http://127.0.0.1:3457). Ako je u okruženju postavljen `SITE_PASSWORD`, ulaz traži tu šifru. Kad polje ostane prazno, kapija je isključena. Admin je na `/admin/prijava` i tu šifru ne traži.

Prvi admin nalog nije nalog u bazi. To je lozinka iz `ADMIN_PASSWORD`. Nema registracije.

`npm test` pokreće provere sadržaja, menija, forme i GitHub objave. `npm run lint` i `npm run build` proveravaju kod.

`npm run seed` vraća početne tekstove i briše stranice napravljene u editoru. Ne pokrećite je na sadržaju koji je već uređivan.

## Objava na Vercel

1. Povežite repozitorijum sa Vercel projektom. Svaki push na `main` pravi novi build.
2. U Vercel env unesite `ADMIN_PASSWORD`, `SESSION_SECRET`, `NEXT_PUBLIC_SITE_URL`, `CONTACT_TO` i `EMAIL_FROM`.
3. Za stvarno slanje upita dodajte `RESEND_API_KEY`. Domen pošiljaoca mora biti potvrđen u Resendu. Dok ključa nema, forma kaže da slanje nije dostupno i čuva uneti tekst.
4. Da bi editor na Vercelu mogao da čuva izmene, dodajte `GITHUB_TOKEN` sa pravom upisa u ovaj repozitorijum, `GITHUB_REPO` u obliku `vlasnik/repo` i `GITHUB_BRANCH=main`. Editor tada pravi jedan commit po čuvanju. Vercel vidi commit i gradi sajt iznova.
5. `DEPLOY_HOOK_URL` je adresa Vercel deploy hook-a. Potrebna je samo ako Git integracija već ne pokreće build. Ako su uključena oba, mogu nastati dva builda.

Na Vercelu fajlovi u pokrenutom buildu se ne menjaju. Izmena postaje javna kada novi build završi. Lokalno, bez GitHub tokena, editor piše u `content/` i javni sajt se osvežava odmah.

## Šta editor radi

- Pravi, menja, objavljuje, povlači i briše stranice.
- Dodaje, premešta, skriva i briše blokove naslova, teksta, slika, galerija, videa i dugmadi. Video je link do hostovanog snimka.
- Menja meni, nadređenu stavku i redosled. Nacrt i obrisana stranica ne ulaze u javni meni.
- Menja SEO naslov, opis, adresu i sliku za deljenje.
- Menja logo, telefon, kontakt, društvene linkove, fusnotu, logotipe udruženja i kartica.
- Engleski prevod je zasebna stranica sa istim ključem prevoda. Prekidač jezika vodi na prevod samo kada je objavljen.

Prazna polja o terapeutu se ne prikazuju. Skriveni blokovi se ne prikazuju. Pravni tekstovi su nacrti dok se ne objave.

## Provere

- `npm test` pokriva šemu sadržaja, javni meni bez nacrta, validaciju forme, potpis i vremenski prag, ograničenje učestalosti, bezbedne linkove, mock slanje bez upisa poruke u log, neuspeh slanja i jedan GitHub commit sa brisanjem fajla.
- `npm run build` pravi statičke stranice, sitemap i robots.
- Na pokrenutom sajtu provereni su početna, padajući meni mišem i tastaturom, engleska ruta, mobilni meni, kolačići i mapa, prijava u editor klikom, nova stranica, objava, brisanje i forma. Uspešno slanje u mock režimu prikazuje zahvalnicu. Kada slanje nije dostupno, forma zadržava unos i prikazuje grešku.
- Stvarni Resend nalog ovde nije bio povezan. Isporuku mejla treba proveriti posle unosa ključa.

## Šta još treba da stigne pre javnog lansiranja

- Providna verzija znaka, ako je imate. Na sadašnjem znaku natpis je uklonjen.
- Ime terapeuta, portret, biografija, edukacija, kvalifikacije, iskustvo i članstva.
- Fotografije prostora ili rada, sa alt tekstom.
- Telefon, i Facebook link ako treba da se prikaže.
- Potvrđene oblasti rada, format susreta, trajanje i opis prvog razgovora.
- Odobreni stručni tekstovi i izvori za stranicu o efikasnosti. Dok ih nema, stranica ne navodi ishode.
- Potvrda pravnih tekstova: politika privatnosti, opšti uslovi i obaveštenje uz formu.
- Logotipi udruženja ili institucija, i po želji logotipi kartica.
- Resend nalog i GitHub token za editor na Vercelu.
- Potvrda da je orijentir na mapi Đeram pijaca, a ne adresa ordinacije. Tačna adresa nije na sajtu.
