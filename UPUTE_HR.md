# Prodan Tartufi — Viber AI narudžbe v6 (ChatGPT + Gemini)

**Aplikacija za mobitel i računalo.** Jedan ulazni sandučić za tekst, slike i screenshotove iz Vibera, PDF, Excel `.xlsx` i CSV. Uključuje 79 artikala, katalog, cjenike kupaca, provjeru prije spremanja, zaštitu od dvostrukog unosa, Excel `.xlsx` izvoz i JSON sigurnosne kopije.

## Najbrže: isprobajte aplikaciju bez online postavljanja

Otvorite `public/index.html` u Chromeu. Odaberite **Samo lokalno** u AI postavkama i upotrijebite **Probni primjer**. Lokalna obrada teksta i Excel tablica radi bez ključa; za OCR fotografija i skeniranih PDF-ova preglednik preuzima OCR biblioteku. Ova HTML datoteka **ne može samostalno zvati ChatGPT/Gemini API** — tome služi sigurni poslužitelj uključen u paket.

## Postavljanje na Netlify (preporučeno preko GitHuba)

1. Raspakirajte ZIP. U privatni GitHub repozitorij stavite **cijeli sadržaj** raspakirane mape, uključujući `netlify.toml`, `public/`, `netlify/functions/`, `api/`, `catalog.json` i `package.json`. Ne dodajte stvarne ključeve ili `.env`.
2. U Netlifyju odaberite **Add new project → Import an existing project → GitHub** i odaberite repozitorij. Base directory i Build command ostavite praznima; Publish directory je `public`, Functions directory `netlify/functions` (automatski iz `netlify.toml`).
3. U **Project configuration → Environment variables** dodajte sljedeće varijable za Production, sa scope Functions ili All scopes:
   - `OPENAI_API_KEY` — vlastiti OpenAI API ključ.
   - `GEMINI_API_KEY` — vlastiti Google Gemini API ključ. Možete postaviti samo jedan ključ ako koristite samo taj servis.
   - `APP_ACCESS_CODE` — vlastita snažna pristupna šifra za zaposlenike (nije unaprijed određena; bez razmaka na početku ili kraju).
   - Opcionalno: `OPENAI_MODEL=gpt-4.1-mini`, `GEMINI_MODEL=gemini-2.5-flash`.
4. Objavite projekt ili pokrenite novi deploy nakon spremanja varijabli. Otvorite `https://VAŠ-PROJEKT.netlify.app/api/ai`: trebate vidjeti JSON s `ok:true`, `requiresAccessCode:true` i dostupnim servisima `openai:true` / `gemini:true`. To provjerava konfiguraciju, ali ne valjanost ključeva.
5. Otvorite početnu stranicu projekta. U **AI prepoznavanje** upišite svoju pristupnu šifru i odaberite **Automatski**, **ChatGPT** ili **Gemini**. Kliknite **Provjeri AI vezu**. Test šalje malu probnu narudžbu AI servisu (može se naplatiti kao API poziv).
6. U Chromeu na Androidu odaberite **Instaliraj aplikaciju** / **Dodaj na početni zaslon**. U Viber grupi **Dijeli → PT Viber AI** ako Viber nudi dijeljenje na instaliranu web-aplikaciju. Inače koristite kopiranje teksta ili dodavanje datoteka.

### Alternativa bez GitHuba (Netlify CLI na računalu)

Instalirajte Node.js 22 i u terminalu otvorite raspakiranu mapu projekta. Pokrenite:

```bash
npx netlify-cli login
npx netlify-cli deploy --prod --dir=public --functions=netlify/functions
```

Odaberite novi ili postojeći projekt. U Netlify dashboardu postavite tri varijable iz koraka 3 i ponovite deploy. Obično povlačenje samo mape `public/` u Netlify Drop objavljuje samo sučelje, bez AI funkcije. Za AI koristite Git integraciju ili CLI, kako bi se funkcija zaista objavila. Samo lokalna obrada radi i bez servera.

Poveznice: https://app.netlify.com/ · https://platform.openai.com/api-keys · https://aistudio.google.com/apikey

ChatGPT Plus i Gemini pretplate nisu API pristup; AI API pozivi mogu se dodatno naplaćivati. Pristupna šifra štiti AI obradu, ne pristup cijelom web-sučelju. Ako mijenjate domenu, izvezite JSON sigurnosnu kopiju i uvezite je na novoj adresi jer lokalne baze preglednika nisu zajedničke između domena.

## Svakodnevni rad Prodan Tartufa

1. Iz Viber grupe kopirajte poruku ili podijelite screenshot/PDF/Excel.
2. U sandučić aplikacije dodajte jednu ili više stavki.
3. Kliknite **Prepoznaj narudžbe**. Aplikacija koristi odabrani AI za tekst/slike/PDF; Excel, CSV i TXT prepoznaje lokalno. Kod greške AI servisa prelazi na lokalno čitanje kad je moguće te prikazuje upozorenje.
4. Provjerite **kupca, datum, šifru, naziv proizvoda i količinu**. Neispravne i nejasne stavke ispravite ručno.
5. Kliknite **Spremi odabrane narudžbe**, pa po potrebi **Excel .xlsx**. Duplikati se označavaju prije spremanja.

## Važna ograničenja i sigurnost

- **Privatnost:** kada je odabran ChatGPT ili Gemini, sadržaj Viber poruke/datoteke šalje se odgovarajućem pružatelju AI usluge radi obrade. Nije prikladno slati osjetljive podatke bez organizacijskog odobrenja. OpenAI pozivi imaju `store:false`; provjerite ugovorne uvjete i postavke podataka oba pružatelja.
- **API sigurnost:** stvarni ključevi nalaze se samo u varijablama okruženja na poslužitelju. **Ne unosite ih u HTML ili JavaScript i ne šaljite drugima ZIP s ključevima.** Zaposlenik u pregledniku upisuje samo internu pristupnu šifru. Ta dijeljena šifra štiti osnovni pristup, ali nije zamjena za pojedinačne račune, server-side rate limiting i evidenciju pristupa u poslovnom sustavu.
- **Veličina AI datoteke:** pojedinačni PDF/slika za izravni serverless AI poziv može imati najviše **2,5 MB**. Veće fotografije aplikacija pokušava smanjiti prije slanja, a preveliki PDF obraditi lokalno OCR-om. Za velike dokumente potreban je prošireni upload servis.
- **Baza narudžbi ostaje lokalna** u pregledniku uređaja. Nije sinkronizirana između zaposlenika niti je server baza. Koristite **JSON sigurnosne kopije i Excel izvoz**. Za zajednički rad svih djelatnika treba dodati autentifikaciju i centralnu bazu podataka.
- **Viber se ne čita automatski:** sadržaj treba podijeliti/kopirati, sukladno mogućnostima Vibera i Androida. Web-aplikacija ne može samostalno čitati privatnu Viber grupu.
- **Cijene:** inicijalne EXW cijene iz prethodne aplikacije su označene DEMO i nisu provjerene. Stavke bez cijene ostaju prazne.
- **Kvaliteta:** AI i OCR mogu pogriješiti. Svaka narudžba ide na pregled, a nepoznate artikle ili količine treba potvrditi.

## Lokalno pokretanje za administratora

Na računalu s Node.js 20+ (nije potrebna instalacija npm paketa):

```bash
cd <raspakirana-mapa>
export OPENAI_API_KEY='...'
export GEMINI_API_KEY='...'
export APP_ACCESS_CODE='...'
npm start
```

Aplikacija je na `http://localhost:3030`; lokalni server sluša samo `127.0.0.1`. Za korištenje na telefonu potreban je HTTPS deployment. Za testne scenarije `npm test` pokreće provjere oba API puta s **simuliranim** AI odgovorima (bez stvarnog troška API-ja).
