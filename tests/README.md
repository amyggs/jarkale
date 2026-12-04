# Regressiotestit

Playwright-hyväksymistestit, jotka ajetaan oikeaa `index.html`-tiedostoa vasten Chromiumissa (Pixel 7 -emulointi).

```
npm i playwright      # kerran
tests/run.sh          # kaikki testit
tests/run.sh test-gym.js
```

| Testi | Kattaa |
|---|---|
| `test-gym.js` | Saliosio: ohjelmien tuonti tekstinä, treenin kirjaus, ajastin, ennätykset, kehityskuvaajat, ohjelmanäkymä, liikenimien täsmäys |
| `test-sync.js` | Google Drive -synkronointi (väärennetyt GIS ja Drive), tilitarkistus, tombstonet, PT-kopio |
| `test-r1.js` | Päiväkirjaus, Päivän tila, PT-vienti ja taaksepäinyhteensopivuus vanhaan versioon (v2.9.3, haetaan gitistä) |
| `test-delete.js` | Päivän kirjauksen poisto, Kumoa, salitreenipäivä |
| `test-haptics.js` | Kosketusvärinän tasot |
| `test-safety.js` | Eheys: ei kaksoismäärittelyjä, perustavoitteet tallentuvat, vioittunut tallenne säilyy, (myöhemmin) nollaus/palautus synkronoinnin kanssa, fontit paikallisesti |
| `test-news.js` | Pilotin uutiskortti (tarvitsee `../jarkale-pilotti`) |
| `test-gymonly.js` | Pelkkää treeniä kirjaavan polku: Trendit, Mitat piilossa, ensimmäinen yhteenveto ja uuden ohjelmapäivän selite (luvut valmiina seuraavalla kerralla), tuonnin nimi ja Tallenna-nappi, viikkorivin selite |
| `test-polish.js` | Viimeistelyt: aloituksen oletusvalinnat (paino, uni, palautuminen, vire, kivut, mitat), Aloita-nappi näkyvissä, kivut, terveysseurannat ja huomio näkyvät Kirjaa-sivulla ilman avaamista (ei lisäseurantanappia), Kivut-osion tilat (kivuton päivä, jatkuva kipu, kirjattu kipu), poikkeamat + Lisää poikkeama -napin takana, käynnissä oleva treeni, jako, Mitä uutta, Tallennettu-ilmoitus |
| `test-effort.js` | Valinnainen koetun rasittavuuden kirjaus (RIR/RPE): asetus, valinta kuitatun sarjan alla, tallennus RPE:nä, yhteenveto, edellinen kerta, jako |
| `test-gymsettings.js` | Treeniasetukset Treeni-välilehdellä, pääasetuksissa vain pääkytkin, takaisin-ele, kapea näyttö |
| `test-settings.js` | Asetusten osioiden järjestys ja otsikot, ei Profiili-osiota (ikä ja maksimisyke Cardio-vyöhykkeissä, pituus ja laskentakaava Mitat-sivulla), Mitat-sivun puuttuvien laskentatietojen kortti; Omat tiedot (pituus, kaava, ikä, maksimisyke yhdessä paikassa), cardio kysyy puuttuvan iän, Mitat-sivun Muuta-linkki |
| `test-backup.js` | Varmuuskopiomuistutus Treeni-kodissa (ehdot, sulkeminen) ja napin siirtymä Asetusten Drive-osioon (ei suoraa latausta); Kirjaa-muistutus |
| `test-setrow.js` | Toistojen − / + aktiivisella sarjalla (lähtö harmaasta ehdotuksesta), mahtuminen 360/412 px, pienennetyn liikerivin rivitys (nimi ei katkea kesken sanan), täytettävän rivin luku isoin ja mahtuu (tekstikoot Normaali ja Järkäle, 360/412 px, 80 ja 103,75 × 100), aktiivinen rivi korkeampi, kuittaus siirtää ja kasvattaa seuraavan, napautus aktivoi tekemättömän rivin ja pitää näppäimistön kentässä, kuitattu rivi ei aktivoidu |
| `test-swap.js` | Vaihda liike kesken treenin: vanhan liikkeen tavoitepaino ja kirjoitetut kilot tyhjenevät, tehdyt sarjat säilyvät, ehdotus uuden liikkeen historiasta |
| `test-sumwrap.js` | Yhteenvedon liikerivit: nimi ei katkea, pitkä sarjarivi siirtyy nimen alle; ennätys liikkeen omalla rivillä, ei erillistä listaa (näkymä, jaettava teksti) |
| `test-swipereset.js` | Päivän vaihto pyyhkäisyllä: kesken vedon piiloutuva kortti (Kehon mittaus) ei jää sivuun siirretyksi, kun palataan tähän päivään |
| `test-strongtext.js` | Strongin Jaa treeni -tekstin tuonti ohjelmaksi: lämmittely pois, paunat kiloiksi, " - " nimessä, @strongapp/linkki/päiväys ohitetaan, tavallinen tuonti ennallaan |
| `test-trainfirst.js` | Treeni ensin: kesken oleva treeni avautuu käynnistyksessä, pelkkä treeni aloittaa Treeni-välilehdeltä, seuraava treeni Kirjaa-näkymässä vain suunniteltuna treenipäivänä |
| `test-hevy.js` | Treenihistorian tuonti Hevyn CSV:stä: tunnistus, päiväysmuoto, lämmittely ja aikasarjat pois, failure/dropset mukaan, paunat, kaksoistuonnin esto, lähde hevy |
| `test-progtext.js` | Ohjelmateksti Word-kopiona (tyhjä rivi joka välissä): supersarja ja kolmoissarja säilyvät, pitkä sulkeissa oleva ohje ohjeeksi, lyhyt tarkenne nimeen, loppupiste ei ohjeeksi |
| `test-extras.js` | Erikoistekniikat: "+ R/P + DS" tuonnissa lisäriveiksi, rivien tunnisteet, painoehdotukset (R/P sama, DS −30 %), ei sarjamäärään eikä ennätyksiin, yhteenveto, jako, seuraava kerta, valikosta lisäys |
| `test-archive.js` | Ohjelman arkistointi: kysymys uuden ohjelman tuonnin jälkeen (edellinen valittu ohjelma), Arkistoi muokkausnäkymän yläreunassa, ei uudella ohjelmalla |
| `test-themes.js` | Kaikki 9 teemaa vaaleana ja tummana, 360 px: tekstin luettavuus mitattuna pikseleistä (kuva tekstin kanssa ja ilman, raja 3,0; himmeät ehdotusarvot 1,6), ei vaakaylivuotoa, tulevien päivien pallot erottuvat, tilarivin väri. Noin 2 min. Yhden teeman ajo: `PAL=soitin tests/run.sh test-themes.js` |
| `test-wrap.js` | Rivitys 360 px: pitkillä ohjelma-, päivä- ja liikenimillä mikään sana ei katkea keskeltä (yhdysmerkki ja ajatusviiva sallittu) eikä mikään mene reunan yli. 11 näkymää (Kirjaa, Trendit, Mitat, Asetukset, Treeni, treeni käynnissä, yhteenveto, muokkaus, liikehistoria, treenin asetukset, tuonnin esikatselu), teemat Järkäle, Teksti-TV ja Kuusnelonen |
| `test-month.js` | Kuukausikuva: treenimäärä ja -päivät (tyhjä treeni ei lasketa, kaksi samana päivänä), treenipäivien selite, suunnitellut päivät, kehitys (vain aiemman historian liikkeet, paras arvioitu maksimi), kuva syntyy kahdella teemalla, Jaa kuukausi -nappi ja kuukauden alun ehdotus (Playwrightin kello), kuukausikortti treenilistan alla (ei Aloitan ja päivien välissä) |
| `test-ios.js` | iPhone selaimessa (iPhone 13 -emulointi Chromiumilla, ei WebKit): aloituksessa ohje Koti-valikkoon lisäämisestä, siirtokortti kun dataa on (Drive ensin), Myöhemmin piilottaa, ei ohjetta Koti-valikosta avattuna eikä Androidissa |
| `test-taps.js` | Napautusmittari: tavallinen treeni oikeilla napautuksilla (aloitus 1, sama sarja kuin viimeksi 1, painon tai toiston muutos 2, väärin kuitatun korjaus 3, lopetus 2; koko esimerkkitreeni 17; aloitus myös varmuuskopiokortin ollessa näkyvissä: Aloita korttien yläpuolella ilman vieritystä, 1 napautus). Kaatuu, jos perustilanne vaatii enemmän napautuksia, pikarivin päivällä ei toista Aloita-nappia, varmuuskopiokehote ei toistu Treeni-sivulla, − / + osuu kentän reunan ulkopuoleltakin |
| `test-e1cap.js` | Arvioitu maksimi vertailuissa enintään 12 toistolla: liikesivun paras sarja ja 1RM, kehityssuunta, yhteenvedon nuoli (samalla painolla toisto lisää on nousu myös yli 12 toistolla) |
| `test-chartrange.js` | Liikekäyrän aikaväli: valinnat vain kun tuovat lisää kertoja, oletus 6 kk, Kaikki koko historia, valinta muistetaan, vuosi pitkän välin päivämäärissä, vanha liike näkyy silti, tiheät pistetunnisteet eivät mene päällekkäin, yhteenvedon nuolet eivät ole punaisia/vihreitä |
| `test-hold.js` | Kirjaa-näkymän −/+ pohjassa: arvo juoksee ja kiihtyy, ei ylimääräistä askelta irrotuksessa, vieritys ei muuta arvoa; askeleet 100 välein sadan ruudukkoon; treenin kilo- ja toistonapit pohjassa (tallennus irrotettaessa) |
| `test-trainsec.js` | Kirjaa: salitreenipäivänä Salitreeni-nappi ilman treenityyppiä, rasitus ja kulku kortissa ja tallessa; ilman salitreeniä kuten ennen |
| `test-move.js` | Siirto omaan domainiin kahden originin välillä: ilmoitus piilossa kunnes kytketään, kaikki tiedot siirtyvät, #-osa poistuu, API-avain ei siirry, rikkinäinen linkki ja peruttu vahvistus eivät muuta tietoja |
| `test-feedback.js` | Palaute kehittäjälle: nappi vain pilotissa (asetukset ja Mitä uutta), mailto osoitteeseen tuki@jarkale.com, mukana versio, laite ja teema mutta ei kirjauksia |
| `test-layout.js` | Tabletti ja tietokone: puhelin ennallaan (myös askeleet), tabletilla 120 % ja paino/uni/askeleet samalla rivillä, tietokoneella sivupalkki palstan vasemmalla kaikissa 18 teemassa, kaaviot leveinä ja uudelleen piirrettyinä, iso näyttö suurenee |
| `test-multiprog.js` | Useampi käytössä oleva ohjelma: kaikkien päivät Treeni-välilehdellä (yhden päivän ohjelmat päivinä, monipäiväiset ryhminä), kierto ohjelmien yli, yksi ohjelma ennallaan, tuonti lisää yhden päivän ohjelmaan |
| `test-exsug.js` | Liikkeen nimen ehdotukset kirjoitettaessa: eri kirjoitusasu ja nimen alku ehdottavat vanhaa liikettä, napautus vaihtaa nimen ja säilyttää tavoitteen, historia jatkuu (editori, treenin lisäys, Vaihda liike) |
| `test-survey.js` | Kysely kehittäjälle: vain käyttäjien versiossa ja viikon käytön jälkeen, mukautuvat kysymykset (sali / päiväseuranta), kulku, ohitus, viestin sisältö (vastaukset ja lukumäärät, ei kirjauksia), Ei nyt ja lähetyksen jälkeen piilossa |
| `test-exmerge.js` | Liikkeen yhdistäminen: ehdokkaat (samassa treenissä olevat pois), turvakopion puuttuessa ei muutosta, kerrat ja ohjelman liike siirtyvät, updatedAt synkronointia varten, historia yhdessä, peruminen palauttaa |
| `test-share.js` | Treenin jako kuvana: kuva tehdään etukäteen; jos jakolupa ehti vanhentua, kysytään Jaa kuva valmiin kuvan kanssa eikä vaihdeta tekstiin |
| `test-prevhist.js` | Aiemmat kerrat treenin aikana Viimeksi-rivin alla: avaus ja sulku muistetaan, uusimmasta vanhimpaan, Koko historia ja paluu käynnissä olevaan treeniin |
| `test-textscale.js` | Iso järjestelmän tekstikoko (fonttikoot × 1,6, 360 px): alapalkki, taukonapit ja tunnusluvut mahtuvat samankokoisina, pitkä liikkeen nimi ei katkea kesken sanan, Drive-nappi ei leikkaudu |
| `test-roundtrip.js` | Varmuuskopion täysi kierros: kaikki tietotyypit → tiedosto → tyhjä selain → palautus → kenttäkohtainen vertailu (myös uudelleenkäynnistyksen jälkeen); vanhan muodon (versio 1) varmuuskopio ja vanha kipukenttä |
| `test-syncconcurrent.js` | Saman treenin muokkaus kahdella laitteella: uudempi voittaa ristiriidoissa, toisen laitteen kuitatut sarjat ja lisätyt liikkeet säilyvät; vanha kopio ei palauta poistettua sarjaa |
| `test-freesession.js` | Treeni ilman ohjelmaa: aloitus yhdellä napautuksella, nimiehdotukset ja viime kerran luvut, uusi liike 1 sarja, päivän vaihto menneeseen (historia ja päiväkirja), Tallenna ohjelmaksi ilman painoja, kierto ennallaan, tyhjää ei tallenneta |
| `test-measdraft.js` | Mittauslomakkeen ja ohjelmatuonnin tekstin luonnos säilyy, vaikka sovellus suljetaan ennen tallennusta; tallennus ja peruminen poistavat luonnoksen; FFMI ihopoimuista omana rivinään, pituutta ja sukupuolta kysytään vasta, kun vyötärö ja kaula on mitattu |
| `test-photos.js` | Kehityskuvat (vaihe 1, ei pilotissa): lisäys kulmineen ja omine nimineen, pienennys, viikkoryhmittely ja painon keskiarvo, vertailu, katselu/muokkaus/poisto, pysyvyys, jako, zip-tallennus ja täsmällinen palautus, tuplien esto, Näytä kaikki |
| `test-trendsparse.js` | Trendit: kerran viikossa mitattu verenpaine ja verensokeri käyränä viikkonäkymässäkin (8 viimeisintä, 90 pv), migreenipäivät viikoittain |
| `test-trendreliab.js` | Trendien luotettavuus: muutos vain kohinarajan yli, ei arvottavia värejä, salivertailu parhaalla sarjalla vs. edellinen jakso, alustava yhteys piilossa |
| `test-logfit.js` | Kirjaa-näkymä puhelimessa: paino, uni ja askeleet riveinä, luvut samassa sarakkeessa, isolla tekstillä otsikko luvun yläpuolelle; 18 teemaa × 3 tekstikokoa × 360/412 px, luvut eivät leikkaudu eivätkä mene yksikön päälle; tabletti ennallaan |
| `test-finish.js` | Treenin lopetus: yläreunan Lopeta piiloon lopetusnäkymässä, päänappi Lopeta ja tallenna, ohjelmapohjan muutos kuvattuna (vaihto, lisätty, pois, järjestys); tavoitteen muokkaus kesken treenin (⋯ → Tavoite, tavoiterivi, virheellinen syöte) ja siirto ohjelmaan |
| `test-diet.js` | Ruokavalio-seuranta: oletuksena pois, Kyllä/Osittain/Ei yhdellä napautuksella ja poisto toisella, Ei ↔ Poikkeava ruokailu, huomiokenttä, Trendit-kortti (vanhat merkinnät, ei värejä), viikkoraportti, CSV v4, varmuuskopion tuonti |
| `test-dietplan.js` | Ruokavalionäkymä: tekstimuodon tulkinta (päivätyypit, ateriat, makrot, summat, vapaa teksti), avaus Kirjaa-kortista, välilehdet ja muisti, ruokakohtaiset makrot, näytön päällä pito, tekoälypyyntö, versiot ja palautus, varmuuskopion tarkistus |
| `test-histfilter.js` | Tehdyt treenit -suodatus: sirut treenin nimistä, kuukausiotsikot määrineen, yhdistetty haku, Näytä lisää suodatetusta, valinnan poisto, erikoismerkit, 18 teemaa 360 px |
| `test-aiprogram.js` | Tekoälyn kirjoittama ohjelmateksti: nimi ja tavoite eri riveillä, sanallinen tavoite, Palautus/Ohje-rivit ohjeeksi, ohjelman nimi, rajausmerkinnät ohjetekstiksi, vanhat muodot ennallaan |
| `test-gymnav.js` | Pelkkä sali: Kirjaa ja Mitat piilossa alapalkissa, Treeni ensimmäisenä, seuranta tai mittaukset palauttavat, kirjaukset säilyvät |

- `run.sh` käynnistää kaksi paikallista palvelinta: 8765 (nykyinen versio) ja 8766 (vertailuversio).
- `fixtures/ohjelma-esimerkki.md` on keksitty ohjelma, jonka rakenne vastaa valmentajan tekstiohjelmaa. Oikeaa ohjelmaa ei tallenneta julkiseen repoon.
- Testit eivät käytä oikeaa dataa: jokainen testi tyhjentää selaimen muistin aluksi.
- Julkaisu: kaikkien testien pitää mennä läpi ennen kuin versio puskataan. `scripts/release.sh` ajaa ne osana julkaisua, ja GitHub Actions ajaa ne jokaisesta pushista (`.github/workflows/tests.yml`).
