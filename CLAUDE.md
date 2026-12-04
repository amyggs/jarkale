# Järkäle – ohjeet tekoälyavustajalle

Henkilökohtainen treeni- ja hyvinvointiseuranta. Yksi HTML-tiedosto (`index.html`), vanilla JS, ei frameworkkeja, ei build-vaihetta. Hostaus GitHub Pages. Kaikki käyttöliittymäteksti suomeksi.

## Repot
- `amyggs/jarkale` (tämä): oma versio, kaikki kehitys tänne.
- `amyggs/jarkale-pilotti`: pilottikäyttäjien versio. **Älä muokkaa pilotin `index.html`:ää käsin.** Se on tämän repon `index.html`, jossa alatunniste on "Pilotti vX", ja sen tekee `scripts/release.sh`. Pilotti tunnistetaan osoitteesta (`html.pilot`: polku `jarkale-pilotti` tai `app.jarkale.com`): PT-ominaisuudet piilossa (`.pt-only`), oma uutiskortti (`PILOT_NEWS`), oma Mitä uutta (`PILOT_CHANGELOG`) ja palautenappi (`.pilot-only`). Pilotin `esittely.html` on jarkale.comin etusivun lähde, ja sitä muokataan pilotin repossa.
- Oma domain (13.11.2026). Kolme julkaisurepoa, joita ei muokata käsin (`release.sh` kirjoittaa ne):
  - `amyggs/jarkale-site` → jarkale.com: pilotin `esittely.html` (linkit app.jarkale.comiin), `tietosuoja.html`, kuvat, fontit, `robots.txt`, `sitemap.xml`.
  - `amyggs/jarkale-app` → app.jarkale.com: pilottiversio, alatunniste "Järkäle vX", sw-etuliite `jarkale-app-v`.
  - `amyggs/jarkale-oma` → oma.jarkale.com: kehittäjän oma versio, `noindex`, sw-etuliite `jarkale-oma-v`.
  - Vanhat amyggs.github.io-osoitteet toimivat siirtymäajan (siirtokortti, `MOVE_ON`), sulku aikaisintaan helmikuussa 2027.
- Kaikki repot sisarkansioina: `../jarkale-pilotti`, `../jarkale-app`, `../jarkale-oma`, `../jarkale-site`. `release.sh` pysähtyy, jos jokin puuttuu: kloonaa ne ensin.

## Julkaisu
1. Tee muutos `index.html`:ään.
2. Nosta alatunnisteen versio (`Järkäle tracking vX.Y.Z`) ja lisää kohta `CHANGELOG`in alkuun (sama versio).
3. Jos muutos on pilotille merkittävä (hän huomaa sen tai hyötyy siitä), lisää kohta myös `PILOT_CHANGELOG`iin: päivämäärä otsikkona, käyttäjän näkökulmasta, ei versionumeroita. Korjaukset, joita käyttäjä ei huomaa, teemakohtaiset hienosäädöt ja kehittäjämerkinnät vain `CHANGELOG`iin.
4. Uusi testi → lisää se `tests/run.sh`:n listaan ja `tests/README.md`:n taulukkoon.
5. `scripts/release.sh` tarkistaa version, nostaa välimuistin (`sw.js`), ajaa `node --check`, rakentaa pilotin ja kolme julkaisurepoa ja ajaa testit. `--commit "vX.Y.Z: …"` tekee lisäksi commitin ja pushin kaikkiin viiteen (muuttumattomat ohitetaan, push yritetään kolmesti). Jos push jää kesken, skripti listaa julkaisematta jääneet: pushaa ne käsin, älä aja skriptiä uudelleen (versiotarkistus estää).
6. GitHub Actions ajaa testit jokaisesta pushista (`.github/workflows/tests.yml`). Tulokset kirjoitetaan ajon huomautuksiksi, joten ne näkyvät ilman lokia: `gh run view <id> --repo amyggs/jarkale` (ANNOTATIONS: yhteenveto kaikista tiedostoista, epäonnistuneista oma virherivi).

Älä julkaise, jos yksikin testi epäonnistuu.

## Testit
- Playwright + Chromium, Pixel 7 -emulointi, ajetaan UTC-ajassa. `tests/run.sh` tai `tests/run.sh test-gym.js`.
- Ennen ajoa vapauta portit: `fuser -k 8765/tcp 8766/tcp`.
- Testit eivät käytä oikeaa dataa. Repo on julkinen: **ei oikeita vientitiedostoja, ohjelmia tai henkilötietoja** repoon, vain keksittyjä esimerkkejä (`tests/fixtures/`).

## Ydin (2.11.2026)
Järkäle on treenipäiväkirja, joka on yhtä kevyt kuin muistiinpanot. Salilla viime kerran luvut ovat valmiina, ja treenin rinnalla kulkee se, mitä kello ei mittaa: miltä tuntui, mihin sattui, mikä päivässä oli poikkeavaa ja miten mitat muuttuvat. Tiedot säilyvät, ja kehityksen näkee yhdellä silmäyksellä.

Periaatteet, joilla jokainen muutos arvioidaan:
1. **Nopeampi kuin muistiinpanot, Strong, Hevy ja SmartReps.** Perustilanteissa vähemmän napautuksia ja sekunteja. Jos muutos lisää vaiheita, asetuksia tai päätöksiä, se ei mene läpi. Napautusmäärät on lukittu testiin `tests/test-taps.js` (treeni alkaa 1 napautuksella, sama sarja kuin viimeksi 1, painon tai toiston muutos 2, korjaus 3, lopetus 2).
2. **Tiedot eivät katoa.** Luotettavuus ja palautettavuus menevät kaiken muun edelle.
3. **Järkäle näyttää, ei neuvo.** Ei painoehdotuksia, valmennusta eikä pisteitä. Ohjelma on käyttäjän tai valmentajan.
Uni, askeleet ja paino ovat kelloissa jo valmiina; Järkäleen oma arvo kehon puolella on tuntemuksissa, kivuissa, päivän poikkeamissa ja mitoissa.

## Tuotteen linja (lukittu)
- Käyttäjällä on jo ohjelma (oma tai valmentajan). Järkäle kirjaa sen ja näyttää, mitä tapahtuu. Ei ohjelmageneraattoria.
- Ei omaa palvelinta, ei käyttäjätiliä, ei analytiikkaa. Data puhelimessa ja halutessa käyttäjän omassa Google Drivessa (`drive.appdata`, `drive.file`). Tekoälyanalyysi vain käyttäjän omalla API-avaimella. Jos tietovirtoihin tulee muutos, päivitä `tietosuoja.html`.
- Rajattu pois: AI-valmentaja, painoehdotukset, ravinto/kaloriseuranta (poikkeukset 30.11.2026 alkaen, molemmat valinnaisia: Ruokavalio-kuittaus Kyllä / Osittain / Ei, ja oman tai valmentajan ruokavalion näyttö tekstistä sellaisenaan, ateriat ja makrot vain siinä muodossa kuin ne on annettu; Järkäle ei laske kaloreita eikä kirjaa syötyä ruokaa), lihaskartta, volyymi- ja tonnimäärät, liikekirjasto, puhekirjaus, levylaskuri, viikkoputki (päiväkohtainen kirjausputki pidetään).
- 20.10.2026 alkaen ei uusia ominaisuuksia ilman erillistä päätöstä. Korjaukset ja selkeytykset sallittuja.

## Teemat
- 9 teemaa (`data-palette`): ampiainen (= Järkäle, oletus), kaurapuuro, magnesium, lasi, soitin, fosfori, kuusnelonen, tekstitv, manageri. Jokaisessa vaalea ja tumma (`data-theme`).
- Käyttöliittymämuutos tarkistetaan kaikissa 9 × 2 yhdistelmässä, kapein leveys 360 px. Vaaleissa teemoissa tarkista erityisesti valkoiset reunat ja läpikuultavat elementit.
- `manifest.webmanifest`: `theme_color` #111312 on tarkoituksellinen. Chrome värittää asennetun sovelluksen Androidin alapalkin sillä; ilman sitä palkki on valkoinen. Älä poista äläkä vaihda vaaleaksi.

## Data
- `S.entries` = päiväkirjaukset (päivämäärä avaimena), `G` = sali (ohjelmat, `G.sessions`).
- Tuodut treenit (`source:"strong"` tai `"hevy"`) eivät luo päiväkirjauksia (`gymHealLinks` ohittaa ne).
- Sarjan `kind:"rp"|"ds"` = rest-pause- tai pudotussarja työsarjan perään (ohjelmassa `extras`). `doneSets` ei sisällä niitä (sarjamäärä, ennätykset, käyrät); `doneRows` sisältää (näyttö, yhteenveto, jako).
- Datamallin muutos vaikuttaa Drive-synkronointiin (poistomerkinnät), CSV-vientiin (`CSV_SCHEMA_VERSION`) ja PT-vientiin: tarkista kaikki kolme.

## Kirjoitustyyli
- Suomalaiset lukumuodot: desimaalipilkku, uni muodossa "7 h 20 min", sitovat välit sarjateksteissä (`60 × 10`).
- Tekstit kertovat käyttäjälle, mitä tapahtuu ja miksi. Ei teknistä jargonia.

## Tilan seuranta
Projektin päätökset ja versiohistoria ovat Clauden projektin dokumenteissa (`claude/jarkale-tracking-tila.md`, jatko-osat `claude/jarkale-tracking-tila-jatko.md`, `-jatko-2.md` ja `-jatko-3.md`; uusin tila ja avoimet asiat viimeisessä). Lue ne ennen isompia muutoksia, jos ne ovat saatavilla.
