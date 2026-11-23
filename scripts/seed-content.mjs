import fs from "node:fs";
import path from "node:path";

if (!process.argv.includes("--confirm")) {
  console.error("Ova skripta prepisuje sadržaj. Pokrenite je sa --confirm samo kada želite da vratite početne nacrte.");
  process.exit(1);
}

const root = process.cwd();
const now = "2026-11-23T12:00:00.000Z";
const image = "/media/tiana-znak.jpg";

function page(entry) {
  return {
    status: "published",
    seoTitle: entry.title,
    seoDescription: entry.description ?? "",
    ogImage: image,
    updatedAt: now,
    blocks: entry.blocks,
    ...entry,
  };
}

function text(id, markdown, extra = {}) {
  return { id, type: "text", markdown, slot: "body", ...extra };
}
function h2(id, value, extra = {}) {
  return { id, type: "heading", level: 2, text: value, slot: "body", ...extra };
}
function h3(id, value, extra = {}) {
  return { id, type: "heading", level: 3, text: value, slot: "body", ...extra };
}

const sr = {
  home: page({
    id: "sr-home",
    locale: "sr",
    slug: "",
    title: "Telesna psihoterapija",
    template: "home",
    translationKey: "home",
    seoTitle: "Telesna psihoterapija u Beogradu",
    description:
      "Praksa telesne psihoterapije na Vračaru. Razgovor u kome ima mesta i za ono što telo nosi. Upit za konsultacije ili termin.",
    blocks: [
      text(
        "b-sr-home-lede",
        "Telesna psihoterapija je razgovor u kome se, pored reči, ostavlja prostor i za dah, držanje, tempo i osećaj. Praksa je u Beogradu, na Vračaru.",
        { slot: "hero-text" },
      ),
      {
        id: "b-sr-home-photo",
        type: "image",
        src: image,
        alt: "Okrugli znak sa linijskim crtežom figure, srcem, grančicama i natpisom Tiana.",
        slot: "hero-image",
      },
      {
        id: "b-sr-home-cta",
        type: "button",
        label: "Zakažite konsultacije ili termin",
        href: "/kontakt",
        slot: "hero-button",
      },
      h2("b-sr-home-q1", "Šta je telesna psihoterapija?"),
      text(
        "b-sr-home-a1",
        "Telesna psihoterapija polazi od toga da iskustvo nije samo u mislima. Ono što je teško reći ponekad se prvo javi kao napetost, umor, plitak dah ili osećaj bez spremne rečenice. U razgovoru se te pojave ne tumače umesto osobe. Prilazi im se pažljivo, tempom koji joj odgovara.",
      ),
      h2("b-sr-home-q2", "Kada ljudi razmatraju ovaj oblik terapije?"),
      text(
        "b-sr-home-a2",
        "Ljudi se javljaju iz različitih razloga: kada je telo dugo pod napetošću, kada reči ne stižu do onoga što osećaju, ili kada žele prostor u kome se ne mora odmah sve objasniti. Da li je ovaj oblik rada odgovarajuć, ne odlučuje se sa sajta. To je pitanje za prvi razgovor.",
      ),
      h2("b-sr-home-q3", "Kako izgleda prvi razgovor?"),
      text(
        "b-sr-home-a3",
        "Prvi korak je upit. U formi ostavljate ime, način kontakta i da li vas zanimaju konsultacije ili termin. Kratka poruka služi dogovoru. Zdravstvene i druge osetljive podatke nemojte unositi u formu. Terapeut se javlja radi dogovora. Slanje forme ne zakazuje termin samo od sebe.",
      ),
    ],
  }),
  therapy: page({
    id: "sr-therapy",
    locale: "sr",
    slug: "o-terapiji",
    title: "O terapiji",
    template: "index",
    translationKey: "therapy",
    description: "Uvod u telesnu psihoterapiju: značenje, primena, pristup, metod, istorijat i mesto za izvore o efikasnosti.",
    blocks: [
      text(
        "b-sr-therapy-intro",
        "Ovde su teme o tome šta je telesna psihoterapija i kako se o njoj može razmišljati. Tekst je uvodan. Stručne tvrdnje i opis konkretnog metoda ove prakse ulaze na sajt tek kada ih terapeut potvrdi.",
      ),
    ],
  }),
  what: page({
    id: "sr-what",
    locale: "sr",
    slug: "o-terapiji/sta-je-telesna-psihoterapija",
    title: "Šta je telesna psihoterapija",
    template: "article",
    translationKey: "what",
    description: "Telesna psihoterapija je razgovor u kome je telo deo iskustva, uz pristanak i bez unapred zadatog postupka.",
    blocks: [
      text(
        "b-sr-what-1",
        "Telesna psihoterapija je skup psihoterapijskih pristupa u kojima je telo deo razgovora, a ne prepreka razgovoru. Osoba i terapeut govore, i uz to mogu da obrate pažnju na ono što se u telu dešava dok se o nečemu priča.",
      ),
      text(
        "b-sr-what-2",
        "To nije masaža, niti vežba u kojoj neko drugi vodi telo. Dodir, pokret ili rad sa dahom, kada se uopšte koriste, pripadaju dogovorenom okviru. Ništa se ne radi bez pristanka.",
      ),
      text(
        "b-sr-what-3",
        "Ova stranica objašnjava pravac. Ne postavlja dijagnozu i ne opisuje lični metod ove prakse. Taj opis biće dodat kada terapeut potvrdi obrazovanje i način rada.",
      ),
    ],
  }),
  use: page({
    id: "sr-use",
    locale: "sr",
    slug: "o-terapiji/primena",
    title: "Primena telesne psihoterapije",
    template: "article",
    translationKey: "use",
    description: "Opšti razlozi zbog kojih ljudi razmatraju telesnu psihoterapiju, bez liste indikacija ove prakse.",
    blocks: [
      text(
        "b-sr-use-1",
        "Ljudi telesnu psihoterapiju razmatraju kada osećaju da je iskustvo ostalo u telu, kada im je teško da se smire, ili kada im je reč sama nedovoljna. Ponekad je povod dugotrajna napetost, osećaj udaljenosti od sopstvenog tela, ili želja da razgovor ide sporije.",
      ),
      text(
        "b-sr-use-2",
        "Ovo nisu indikacije ove ordinacije. Spisak oblasti rada biće objavljen tek kada ga terapeut potvrdi. Do tada, upit je mesto da se kratko kaže šta vas dovodi, bez zdravstvenih detalja u poruci.",
      ),
      h3("b-sr-use-h", "Oblasti rada ove prakse", { hidden: true }),
      text("b-sr-use-hidden", "Ovde unesite samo oblasti koje želite javno da navedete.", { hidden: true }),
    ],
  }),
  benefits: page({
    id: "sr-benefits",
    locale: "sr",
    slug: "o-terapiji/prednosti",
    title: "Prednosti",
    template: "article",
    translationKey: "benefits",
    description: "Šta okvir telesne psihoterapije može da ponudi kao način rada, bez obećanja o ishodu.",
    blocks: [
      text(
        "b-sr-benefits-1",
        "Nije korektno obećati ishod. Ono što ovaj okvir može da ponudi jeste način rada: sporiji tempo, pažnja na telo i dogovor o tome šta je prijatno, a šta nije.",
      ),
      text(
        "b-sr-benefits-2",
        "Neki ljudi traže baš to, da se ne mora sve odmah pretvoriti u objašnjenje. Da li će im takav rad odgovarati, vidi se u odnosu, ne u listi prednosti.",
      ),
      text(
        "b-sr-benefits-3",
        "Tvrdnje o učinku nisu na ovoj stranici. Ako budu objavljene, stoje uz izvore na stranici o efikasnosti, i to tek posle potvrde terapeuta.",
      ),
    ],
  }),
  approach: page({
    id: "sr-approach",
    locale: "sr",
    slug: "o-terapiji/pristup",
    title: "Pristup",
    template: "article",
    translationKey: "approach",
    description: "Radni opis pristupa: saradnja, tempo osobe i pristanak pre bilo kakvog rada sa telom.",
    blocks: [
      text(
        "b-sr-approach-1",
        "Pristup koji je ovde opisan polazi od saradnje. Osoba zna svoj tempo. Terapeut ne tumači osećaj umesto nje i ne uvodi telo u rad bez jasnog pristanka.",
      ),
      text(
        "b-sr-approach-2",
        "Poverljivost ima i praktičnu granicu na sajtu: e-pošta nije mesto za zdravstvenu istoriju. Osetljive teme ostaju za razgovor, kada se dogovori kako i gde se on odvija.",
      ),
      text(
        "b-sr-approach-3",
        "Ovo je radni opis. Terapeut ga može suziti ili dopuniti iz administracije, svojim rečima.",
      ),
    ],
  }),
  method: page({
    id: "sr-method",
    locale: "sr",
    slug: "o-terapiji/metod-rada",
    title: "Metod rada",
    template: "article",
    translationKey: "method",
    description: "Opšti opis susreta u telesnoj psihoterapiji. Konkretan metod ove prakse čeka potvrdu.",
    blocks: [
      text(
        "b-sr-method-1",
        "Susret, kada se dogovori, obično ima okvir razgovora. U telesnoj psihoterapiji taj razgovor može da uključi i pažnju na dah, držanje, pokret ili osećaj u telu. Šta će od toga biti deo rada, dogovara se. Nema unapred zadatog redosleda koji važi za svaku osobu.",
      ),
      text(
        "b-sr-method-2",
        "Konkretan metod ove prakse, naziv škole i trajanje susreta nisu objavljeni dok terapeut to ne potvrdi. Do tada, stranica ostaje na ovom opštem opisu.",
      ),
      h3("b-sr-method-h", "Metod ove prakse", { hidden: true }),
      text(
        "b-sr-method-hidden",
        "Unesite potvrđen opis metoda, trajanja i okvira susreta. Ovaj blok je skriven dok ga ne prikažete.",
        { hidden: true },
      ),
    ],
  }),
  history: page({
    id: "sr-history",
    locale: "sr",
    slug: "o-terapiji/istorijat",
    title: "Istorijat telesne psihoterapije",
    template: "article",
    translationKey: "history",
    description: "Kratak istorijski uvod u telesnu psihoterapiju, bez navođenja nepotvrđenog članstva terapeuta.",
    blocks: [
      text(
        "b-sr-history-1",
        "Telesna psihoterapija ima više korena u dvadesetom veku. Kao istorijski početak često se pominje rad Vilhelma Rajha i vegetoterapija, u kojoj je telesna napetost posmatrana kao deo psihološkog iskustva. Kasnije su nastajale zasebne škole. Među poznatijima su bioenergetika Aleksandra Lovena i biodinamička psihologija Gerde Bojesen.",
      ),
      text(
        "b-sr-history-2",
        "Danas je polje šire od jedne škole. U Evropi postoji i strukovno udruženje, European Association for Body Psychotherapy, koje okuplja praktičare i edukativne institute. Članstvo u tom ili bilo kom drugom udruženju ovde nije navedeno, jer nije potvrđeno.",
      ),
      text(
        "b-sr-history-3",
        "Istorijat konkretne edukacije biće dodat uz biografiju, kada terapeut dostavi podatke.",
      ),
    ],
  }),
  efficacy: page({
    id: "sr-efficacy",
    locale: "sr",
    slug: "o-terapiji/efikasnost",
    title: "Efikasnost primene telesne psihoterapije",
    template: "article",
    translationKey: "efficacy",
    description: "Stranica za izvore o efikasnosti. Ne navodi ishode dok terapeut ne odobri tekst i izvore.",
    blocks: [
      text(
        "b-sr-efficacy-1",
        "O efikasnosti se može govoriti ozbiljno samo uz proverljive izvore i uz formulaciju koju terapeut odobri. Ova stranica namerno ne navodi procente, dijagnoze niti obećanja o ishodu.",
      ),
      text(
        "b-sr-efficacy-2",
        "Istraživanja u oblasti telesne psihoterapije postoje, ali se razlikuju po metodi, uzorku i tome šta mere. Bez odabranog izvora nije korektno reći da je učinak dokazan, niti izdvojiti jedan rezultat.",
      ),
      text(
        "b-sr-efficacy-3",
        "Kada terapeut dostavi tekst i izvore, oni će stajati ispod, uz jasnu naznaku šta izvor tvrdi, a šta ne tvrdi.",
      ),
      h2("b-sr-efficacy-sources", "Izvori"),
      text("b-sr-efficacy-empty", "Izvori još nisu uneti."),
    ],
  }),
  therapist: page({
    id: "sr-therapist",
    locale: "sr",
    slug: "o-terapeutu",
    title: "O terapeutu",
    template: "therapist",
    translationKey: "therapist",
    description: "Mesto za portret, ime, biografiju i obrazovanje terapeuta. Nepotvrđeni podaci se ne prikazuju.",
    blocks: [
      text(
        "b-sr-therapist-1",
        "Ime, portret, biografija, edukacija, kvalifikacije, iskustvo i članstva biće objavljeni kada terapeut potvrdi podatke. Prazna polja u administraciji se na sajtu ne prikazuju.",
      ),
    ],
  }),
  work: page({
    id: "sr-work",
    locale: "sr",
    slug: "oblast-i-nacin-rada",
    title: "Oblast i način rada",
    template: "article",
    translationKey: "work",
    description: "Potvrđene praktične informacije: Beograd, Vračar, orijentir Đeram pijaca i dogovor termina posle upita.",
    blocks: [
      h2("b-sr-work-where", "Gde"),
      text(
        "b-sr-work-where-t",
        "Razgovori se dogovaraju u Beogradu, na Vračaru. Orijentir u kraju je Đeram pijaca. Tačna adresa ordinacije nije objavljena na sajtu.",
      ),
      h2("b-sr-work-how", "Kako se javiti"),
      text(
        "b-sr-work-how-t",
        "Upit šaljete preko kontakt forme. Birate konsultacije ili termin i ostavljate način na koji možemo da vam se javimo. Termin se dogovara naknadno i nije automatski.",
      ),
      h2("b-sr-work-not", "Šta ne unosite u poruku"),
      text(
        "b-sr-work-not-t",
        "Poruka služi dogovoru. Zdravstvene i druge osetljive podatke ostavite za razgovor, ne za formu.",
      ),
      h2("b-sr-work-areas", "Oblasti rada", { hidden: true }),
      text("b-sr-work-areas-t", "Unesite samo potvrđene oblasti.", { hidden: true }),
      h2("b-sr-work-format", "Format susreta", { hidden: true }),
      text(
        "b-sr-work-format-t",
        "Unesite da li je rad uživo, trajanje i druga praktična pravila kada budu potvrđena.",
        { hidden: true },
      ),
      h2("b-sr-work-first", "Prvi razgovor", { hidden: true }),
      text(
        "b-sr-work-first-t",
        "Unesite potvrđen opis prvog razgovora: trajanje, da li se naplaćuje i šta se na njemu dogovara.",
        { hidden: true },
      ),
    ],
  }),
  contact: page({
    id: "sr-contact",
    locale: "sr",
    slug: "kontakt",
    title: "Kontakt",
    template: "contact",
    translationKey: "contact",
    description: "Upit za konsultacije ili termin. Beograd, Vračar. Orijentir je Đeram pijaca.",
    blocks: [
      text(
        "b-sr-contact-1",
        "Za konsultacije ili termin pošaljite upit. Javićemo vam se radi dogovora. U poruku ne unosite zdravstvene podatke.",
      ),
    ],
  }),
  privacy: page({
    id: "sr-privacy",
    locale: "sr",
    slug: "politika-privatnosti",
    title: "Politika privatnosti",
    status: "draft",
    template: "legal",
    translationKey: "privacy",
    description: "Radni nacrt politike privatnosti. Čeka potvrdu pre objave.",
    blocks: [
      text(
        "b-sr-privacy-0",
        "Ovo je radni nacrt za potvrdu terapeuta i pravnog savetnika pre javnog objavljivanja. Nije pravni savet.",
      ),
      h2("b-sr-privacy-1", "Ko obrađuje podatke"),
      text(
        "b-sr-privacy-1t",
        "Sajt telesna-psihoterapija.rs vodi praksa telesne psihoterapije u Beogradu. Ime, pravni oblik i adresa rukovaoca biće dopisani pre objave.",
      ),
      h2("b-sr-privacy-2", "Koji podaci i zbog čega"),
      text(
        "b-sr-privacy-2t",
        "Forma traži ime, e-poštu, opcioni telefon, izbor konsultacija ili termina i opcionu kratku poruku. Svrha je da terapeut odgovori i dogovori razgovor. Forma ne služi za zdravstveni karton i ne treba u nju unositi osetljive podatke.",
      ),
      h2("b-sr-privacy-3", "Gde podaci odlaze"),
      text(
        "b-sr-privacy-3t",
        "Upit se šalje e-poštom na kontakt@telesna-psihoterapija.rs preko servisa za poštu. Sajt nema bazu u koju se upiti upisuju i ne šalje sadržaj forme analitici. Rok čuvanja u poštanskom sandučetu treba da odredi terapeut pre objave.",
      ),
      h2("b-sr-privacy-4", "Kolačići"),
      text(
        "b-sr-privacy-4t",
        "Javni sajt ne postavlja kolačić samo zato što je stranica otvorena. Administracija koristi neophodan kolačić sesije. Mapa, ugrađeni video i eventualna analitika učitavaju se tek posle pristanka, i samo ako su uključeni u podešavanjima.",
      ),
      h2("b-sr-privacy-5", "Prava"),
      text(
        "b-sr-privacy-5t",
        "Možete tražiti pristup, ispravku ili brisanje podataka iz prepiske, kao i da uložite prigovor. Zahtev šaljete na kontakt@telesna-psihoterapija.rs. Pravo na pritužbu Povereniku za informacije od javnog značaja i zaštitu podataka o ličnosti ostaje. Ovaj odeljak treba pravno proveriti pre objave.",
      ),
    ],
  }),
  terms: page({
    id: "sr-terms",
    locale: "sr",
    slug: "opsti-uslovi",
    title: "Opšti uslovi poslovanja",
    status: "draft",
    template: "legal",
    translationKey: "terms",
    description: "Radni nacrt uslova. Čeka potvrdu pre objave.",
    blocks: [
      text(
        "b-sr-terms-0",
        "Ovo je radni nacrt za potvrdu pre objave. Nije pravni savet i ne zamenjuje ugovor o terapijskom radu.",
      ),
      text(
        "b-sr-terms-1",
        "Sajt daje osnovne informacije o telesnoj psihoterapiji i način da se pošalje upit. Slanje forme nije zakazivanje termina i nije početak terapije. Termin, okvir i naknada dogovaraju se naknadno.",
      ),
      text(
        "b-sr-terms-2",
        "Tekst na sajtu nije dijagnoza, savet za hitna stanja niti obećanje ishoda. U hitnim situacijama obratite se službi hitne pomoći ili najbližoj zdravstvenoj ustanovi.",
      ),
      text(
        "b-sr-terms-3",
        "Sadržaj može da se menja. Objavljene stranice važe u obliku u kome su vidljive na sajtu. Nacrti nisu javni.",
      ),
    ],
  }),
};

const en = {
  home: page({
    id: "en-home",
    locale: "en",
    slug: "",
    title: "Body psychotherapy",
    template: "home",
    translationKey: "home",
    seoTitle: "Body psychotherapy in Belgrade",
    description:
      "A body psychotherapy practice in Vračar, Belgrade. A conversation with room for what the body carries. Ask about a consultation or an appointment.",
    blocks: [
      text(
        "b-en-home-lede",
        "Body psychotherapy is a conversation that leaves room, alongside words, for breath, posture, pace and feeling. The practice is in Belgrade, in Vračar.",
        { slot: "hero-text" },
      ),
      {
        id: "b-en-home-photo",
        type: "image",
        src: image,
        alt: "A round mark with a line drawing of a figure, a heart, sprigs, and the word Tiana.",
        slot: "hero-image",
      },
      {
        id: "b-en-home-cta",
        type: "button",
        label: "Ask about a consultation or an appointment",
        href: "/en/contact",
        slot: "hero-button",
      },
      h2("b-en-home-q1", "What is body psychotherapy?"),
      text(
        "b-en-home-a1",
        "Body psychotherapy starts from the idea that experience is not only in thoughts. What is hard to say may show up first as tension, tiredness, a shallow breath, or a feeling without a ready sentence. Those signs are not interpreted for the person. They are approached carefully, at a pace that suits them.",
      ),
      h2("b-en-home-q2", "When do people consider this kind of therapy?"),
      text(
        "b-en-home-a2",
        "People get in touch for different reasons: when the body has been under strain for a long time, when words do not reach what they feel, or when they want a place where not everything has to be explained at once. Whether this way of working is a fit is not decided by the website. It is a question for the first conversation.",
      ),
      h2("b-en-home-q3", "What does the first conversation look like?"),
      text(
        "b-en-home-a3",
        "The first step is an inquiry. The form asks for your name, a way to reply, and whether you are asking about a consultation or an appointment. A short note is for arranging that reply. Please do not put health details or other sensitive information in the form. The therapist replies to arrange the next step. Sending the form does not book a time by itself.",
      ),
    ],
  }),
  therapy: page({
    id: "en-therapy",
    locale: "en",
    slug: "about-therapy",
    title: "About therapy",
    template: "index",
    translationKey: "therapy",
    description: "An introduction to body psychotherapy: meaning, use, approach, method, history, and a place for sources on effectiveness.",
    blocks: [
      text(
        "b-en-therapy-intro",
        "These pages introduce body psychotherapy and how it can be thought about. The writing is introductory. Clinical claims, and the concrete method of this practice, are published only after the therapist confirms them.",
      ),
    ],
  }),
  what: page({
    id: "en-what",
    locale: "en",
    slug: "about-therapy/what-is-body-psychotherapy",
    title: "What is body psychotherapy",
    template: "article",
    translationKey: "what",
    description: "Body psychotherapy is a conversation in which the body is part of the experience, with consent and without a fixed procedure.",
    blocks: [
      text(
        "b-en-what-1",
        "Body psychotherapy is a group of psychotherapeutic approaches in which the body is part of the conversation, not an obstacle to it. The person and the therapist talk, and they may also notice what happens in the body while something is being said.",
      ),
      text(
        "b-en-what-2",
        "It is not massage, and it is not an exercise in which someone else directs the body. Touch, movement or work with the breath, when they are used at all, belong to an agreed frame. Nothing is done without consent.",
      ),
      text(
        "b-en-what-3",
        "This page explains the field. It does not make a diagnosis and it does not describe the personal method of this practice. That description will be added when the therapist confirms their training and way of working.",
      ),
    ],
  }),
  use: page({
    id: "en-use",
    locale: "en",
    slug: "about-therapy/applications",
    title: "Applications of body psychotherapy",
    template: "article",
    translationKey: "use",
    description: "General reasons people consider body psychotherapy, without a list of this practice's indications.",
    blocks: [
      text(
        "b-en-use-1",
        "People consider body psychotherapy when an experience seems to stay in the body, when it is hard to settle, or when words alone are not enough. Sometimes the reason is long-lasting tension, a sense of distance from one's own body, or a wish for a slower conversation.",
      ),
      text(
        "b-en-use-2",
        "These are not the indications of this practice. A list of areas of work will be published only after the therapist confirms it. Until then, the inquiry is the place to say briefly what brings you, without health details in the message.",
      ),
      h3("b-en-use-h", "Areas of work in this practice", { hidden: true }),
      text("b-en-use-hidden", "Enter only the areas you want to state publicly.", { hidden: true }),
    ],
  }),
  benefits: page({
    id: "en-benefits",
    locale: "en",
    slug: "about-therapy/benefits",
    title: "Benefits",
    template: "article",
    translationKey: "benefits",
    description: "What the frame of body psychotherapy can offer as a way of working, without promising an outcome.",
    blocks: [
      text(
        "b-en-benefits-1",
        "It is not right to promise an outcome. What this frame can offer is a way of working: a slower pace, attention to the body, and an agreement about what is welcome and what is not.",
      ),
      text(
        "b-en-benefits-2",
        "Some people are looking for exactly that, a place where not everything has to become an explanation at once. Whether the work will suit them is seen in the relationship, not in a list of benefits.",
      ),
      text(
        "b-en-benefits-3",
        "Claims about effect are not on this page. If they are published, they will sit with sources on the effectiveness page, and only after the therapist confirms them.",
      ),
    ],
  }),
  approach: page({
    id: "en-approach",
    locale: "en",
    slug: "about-therapy/approach",
    title: "Approach",
    template: "article",
    translationKey: "approach",
    description: "A working description of the approach: collaboration, the person's pace, and consent before any work with the body.",
    blocks: [
      text(
        "b-en-approach-1",
        "The approach described here starts from collaboration. The person knows their pace. The therapist does not interpret a feeling for them and does not bring the body into the work without clear consent.",
      ),
      text(
        "b-en-approach-2",
        "Confidentiality also has a practical limit on the website: email is not the place for a health history. Sensitive subjects stay in the conversation, once it is clear how and where that conversation happens.",
      ),
      text(
        "b-en-approach-3",
        "This is a working description. The therapist can narrow or extend it from the admin, in their own words.",
      ),
    ],
  }),
  method: page({
    id: "en-method",
    locale: "en",
    slug: "about-therapy/method",
    title: "Method",
    template: "article",
    translationKey: "method",
    description: "A general description of a body psychotherapy meeting. The method of this practice is waiting for confirmation.",
    blocks: [
      text(
        "b-en-method-1",
        "A meeting, once arranged, usually has the frame of a conversation. In body psychotherapy that conversation may also include attention to breath, posture, movement or sensation. What becomes part of the work is agreed. There is no sequence that applies to every person in advance.",
      ),
      text(
        "b-en-method-2",
        "The concrete method of this practice, the name of a school, and the length of a meeting are not published until the therapist confirms them. Until then, the page stays with this general description.",
      ),
      h3("b-en-method-h", "The method of this practice", { hidden: true }),
      text(
        "b-en-method-hidden",
        "Enter a confirmed description of the method, the length, and the frame of a meeting. This block stays hidden until you show it.",
        { hidden: true },
      ),
    ],
  }),
  history: page({
    id: "en-history",
    locale: "en",
    slug: "about-therapy/history",
    title: "A short history of body psychotherapy",
    template: "article",
    translationKey: "history",
    description: "A short historical introduction to body psychotherapy, without stating an unconfirmed membership.",
    blocks: [
      text(
        "b-en-history-1",
        "Body psychotherapy has several roots in the twentieth century. A historical starting point often mentioned is the work of Wilhelm Reich and vegetotherapy, in which bodily tension was treated as part of psychological experience. Later schools developed separately. Among the better known are Alexander Lowen's bioenergetics and Gerda Boyesen's biodynamic psychology.",
      ),
      text(
        "b-en-history-2",
        "The field today is wider than one school. In Europe there is also a professional association, the European Association for Body Psychotherapy, which brings together practitioners and training institutes. Membership in that or any other association is not stated here, because it has not been confirmed.",
      ),
      text(
        "b-en-history-3",
        "The history of this therapist's training will be added with the biography, once those details are provided.",
      ),
    ],
  }),
  efficacy: page({
    id: "en-efficacy",
    locale: "en",
    slug: "about-therapy/effectiveness",
    title: "Effectiveness of body psychotherapy",
    template: "article",
    translationKey: "efficacy",
    description: "A page for sources on effectiveness. It states no outcomes until the therapist approves the text and the sources.",
    blocks: [
      text(
        "b-en-efficacy-1",
        "Effectiveness can be discussed seriously only with sources that can be checked, and with wording the therapist approves. This page deliberately gives no percentages, diagnoses, or promises about outcome.",
      ),
      text(
        "b-en-efficacy-2",
        "Research in body psychotherapy exists, but studies differ in method, sample, and what they measure. Without a chosen source it is not right to say that an effect is proven, or to single out one result.",
      ),
      text(
        "b-en-efficacy-3",
        "When the therapist provides the text and the sources, they will sit below, with a clear note of what a source claims and what it does not claim.",
      ),
      h2("b-en-efficacy-sources", "Sources"),
      text("b-en-efficacy-empty", "No sources have been added yet."),
    ],
  }),
  therapist: page({
    id: "en-therapist",
    locale: "en",
    slug: "the-therapist",
    title: "The therapist",
    template: "therapist",
    translationKey: "therapist",
    description: "A place for the portrait, name, biography and training. Unconfirmed details are not shown.",
    blocks: [
      text(
        "b-en-therapist-1",
        "The name, portrait, biography, education, qualifications, experience and memberships will be published when the therapist confirms them. Empty fields in the admin are not shown on the site.",
      ),
    ],
  }),
  work: page({
    id: "en-work",
    locale: "en",
    slug: "how-we-work",
    title: "Areas and way of working",
    template: "article",
    translationKey: "work",
    description: "Confirmed practical information: Belgrade, Vračar, the Đeram market as a landmark, and appointments arranged after an inquiry.",
    blocks: [
      h2("b-en-work-where", "Where"),
      text(
        "b-en-work-where-t",
        "Conversations are arranged in Belgrade, in Vračar. The landmark in the neighbourhood is Đeram market. The exact address of the practice is not published on the site.",
      ),
      h2("b-en-work-how", "How to get in touch"),
      text(
        "b-en-work-how-t",
        "Send an inquiry through the contact form. Choose a consultation or an appointment and leave a way for us to reply. The time is arranged afterwards. It is not automatic.",
      ),
      h2("b-en-work-not", "What not to put in the message"),
      text(
        "b-en-work-not-t",
        "The message is for arranging a reply. Leave health information and other sensitive details for the conversation, not for the form.",
      ),
      h2("b-en-work-areas", "Areas of work", { hidden: true }),
      text("b-en-work-areas-t", "Enter only confirmed areas.", { hidden: true }),
      h2("b-en-work-format", "Format of meetings", { hidden: true }),
      text(
        "b-en-work-format-t",
        "Enter whether the work is in person, how long it lasts, and other practical rules once they are confirmed.",
        { hidden: true },
      ),
      h2("b-en-work-first", "The first conversation", { hidden: true }),
      text(
        "b-en-work-first-t",
        "Enter a confirmed description of the first conversation: length, whether there is a fee, and what is agreed there.",
        { hidden: true },
      ),
    ],
  }),
  contact: page({
    id: "en-contact",
    locale: "en",
    slug: "contact",
    title: "Contact",
    template: "contact",
    translationKey: "contact",
    description: "An inquiry for a consultation or an appointment. Belgrade, Vračar. The landmark is Đeram market.",
    blocks: [
      text(
        "b-en-contact-1",
        "For a consultation or an appointment, send an inquiry. We will reply to arrange the next step. Please do not put health information in the message.",
      ),
    ],
  }),
  privacy: page({
    id: "en-privacy",
    locale: "en",
    slug: "privacy-policy",
    title: "Privacy policy",
    status: "draft",
    template: "legal",
    translationKey: "privacy",
    description: "A working draft of the privacy policy. It waits for confirmation before publication.",
    blocks: [
      text(
        "b-en-privacy-0",
        "This is a working draft for the therapist and a legal adviser to confirm before publication. It is not legal advice.",
      ),
      h2("b-en-privacy-1", "Who handles the information"),
      text(
        "b-en-privacy-1t",
        "The site telesna-psihoterapija.rs is run by a body psychotherapy practice in Belgrade. The name, legal form and address of the controller will be added before publication.",
      ),
      h2("b-en-privacy-2", "Which details, and why"),
      text(
        "b-en-privacy-2t",
        "The form asks for a name, an email address, an optional phone number, a choice of consultation or appointment, and an optional short message. The purpose is for the therapist to reply and arrange a conversation. The form is not a health record, and sensitive details should not be entered.",
      ),
      h2("b-en-privacy-3", "Where the details go"),
      text(
        "b-en-privacy-3t",
        "The inquiry is emailed to kontakt@telesna-psihoterapija.rs through a mail service. The site has no database in which inquiries are stored, and it does not send the form to analytics. The therapist should set the retention period in the mailbox before publication.",
      ),
      h2("b-en-privacy-4", "Cookies"),
      text(
        "b-en-privacy-4t",
        "Opening a public page does not set a cookie by itself. The admin uses a necessary session cookie. A map, an embedded video and any analytics load only after consent, and only if they are switched on in settings.",
      ),
      h2("b-en-privacy-5", "Rights"),
      text(
        "b-en-privacy-5t",
        "You can ask for access, correction or deletion of details in the correspondence, and you can object. Write to kontakt@telesna-psihoterapija.rs. The right to complain to the Commissioner for Information of Public Importance and Personal Data Protection remains. This section should be checked legally before publication.",
      ),
    ],
  }),
  terms: page({
    id: "en-terms",
    locale: "en",
    slug: "terms",
    title: "Terms",
    status: "draft",
    template: "legal",
    translationKey: "terms",
    description: "A working draft of the terms. It waits for confirmation before publication.",
    blocks: [
      text(
        "b-en-terms-0",
        "This is a working draft for confirmation before publication. It is not legal advice and it does not replace an agreement about therapeutic work.",
      ),
      text(
        "b-en-terms-1",
        "The site gives basic information about body psychotherapy and a way to send an inquiry. Sending the form is not a booking and it is not the start of therapy. The time, the frame and any fee are arranged afterwards.",
      ),
      text(
        "b-en-terms-2",
        "Text on the site is not a diagnosis, advice for an emergency, or a promise of an outcome. In an emergency, contact emergency services or the nearest medical institution.",
      ),
      text(
        "b-en-terms-3",
        "The content can change. Published pages apply in the form visible on the site. Drafts are not public.",
      ),
    ],
  }),
};

function navItem(id, label, pageId, children = []) {
  return { id, label, pageId, href: null, children };
}

const navigation = {
  sr: [
    navItem("nav-sr-home", "Početna", "sr-home"),
    navItem("nav-sr-therapy", "O terapiji", "sr-therapy", [
      navItem("nav-sr-what", "Šta je telesna psihoterapija", "sr-what"),
      navItem("nav-sr-use", "Primena telesne psihoterapije", "sr-use"),
      navItem("nav-sr-benefits", "Prednosti", "sr-benefits"),
      navItem("nav-sr-approach", "Pristup", "sr-approach"),
      navItem("nav-sr-method", "Metod rada", "sr-method"),
      navItem("nav-sr-history", "Istorijat telesne psihoterapije", "sr-history"),
      navItem("nav-sr-efficacy", "Efikasnost primene telesne psihoterapije", "sr-efficacy"),
    ]),
    navItem("nav-sr-therapist", "O terapeutu", "sr-therapist"),
    navItem("nav-sr-work", "Oblast i način rada", "sr-work"),
    navItem("nav-sr-contact", "Kontakt", "sr-contact"),
  ],
  en: [
    navItem("nav-en-home", "Home", "en-home"),
    navItem("nav-en-therapy", "About therapy", "en-therapy", [
      navItem("nav-en-what", "What is body psychotherapy", "en-what"),
      navItem("nav-en-use", "Applications", "en-use"),
      navItem("nav-en-benefits", "Benefits", "en-benefits"),
      navItem("nav-en-approach", "Approach", "en-approach"),
      navItem("nav-en-method", "Method", "en-method"),
      navItem("nav-en-history", "History", "en-history"),
      navItem("nav-en-efficacy", "Effectiveness", "en-efficacy"),
    ]),
    navItem("nav-en-therapist", "The therapist", "en-therapist"),
    navItem("nav-en-work", "How we work", "en-work"),
    navItem("nav-en-contact", "Contact", "en-contact"),
  ],
};

const settings = {
  siteName: "Telesna psihoterapija",
  logo: "",
  logoAlt: "Telesna psihoterapija",
  phone: "",
  email: "kontakt@telesna-psihoterapija.rs",
  locationLabel: "Beograd, Vračar",
  landmarkLabel: "Đeram pijaca · orijentir",
  landmarkLat: 44.80133,
  landmarkLng: 20.48723,
  mapLink: "https://www.openstreetmap.org/?mlat=44.80133&mlon=20.48723#map=17/44.80133/20.48723",
  instagram: "https://www.instagram.com/tiana_body_soul_mind/",
  facebook: "",
  footerNote: "Razgovor se dogovara nakon upita. Tačna adresa ordinacije nije objavljena.",
  partners: [],
  cardLogos: [],
  therapist: {
    name: "",
    portrait: "",
    portraitAlt: "",
    bio: "",
    education: "",
    qualifications: "",
    experience: "",
    memberships: "",
  },
  privacyNotice:
    "Radni nacrt, čeka potvrdu: podaci iz forme (ime, e-pošta, opcioni telefon, vrsta upita i opcioni tekst) šalju se e-poštom na kontakt@telesna-psihoterapija.rs radi dogovora razgovora. Ne čuvaju se u bazi sajta. Ne unosite zdravstvene podatke.",
  privacyNoticeApproved: false,
  integrations: {
    mapEmbed: true,
    analyticsProvider: "none",
    analyticsDomain: "",
  },
};

const media = [
  {
    id: "tiana-znak",
    filename: "tiana-znak.jpg",
    alt: "Okrugli znak sa linijskim crtežom figure, srcem, grančicama i natpisom Tiana.",
    uploadedAt: now,
  },
];

const pagesDir = path.join(root, "content", "pages");
fs.mkdirSync(pagesDir, { recursive: true });
for (const file of fs.readdirSync(pagesDir)) {
  if (file.endsWith(".json")) fs.unlinkSync(path.join(pagesDir, file));
}

const pages = [...Object.values(sr), ...Object.values(en)];
for (const entry of pages) {
  const { description, ...rest } = entry;
  const output = { ...rest, seoDescription: rest.seoDescription || description || "" };
  delete output.description;
  fs.writeFileSync(path.join(pagesDir, `${output.id}.json`), `${JSON.stringify(output, null, 2)}\n`);
}
fs.writeFileSync(path.join(root, "content", "navigation.json"), `${JSON.stringify(navigation, null, 2)}\n`);
fs.writeFileSync(path.join(root, "content", "settings.json"), `${JSON.stringify(settings, null, 2)}\n`);
fs.writeFileSync(path.join(root, "content", "media.json"), `${JSON.stringify(media, null, 2)}\n`);
console.log(`Upisano stranica: ${pages.length}`);
