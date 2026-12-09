# Ohtu Web – lounasravintola

Ravintolan verkkosovellus, jossa asiakkaat voivat selata ruokalistaa ja lounaslistaa, tehdä tilauksia sekä hallita käyttäjätiliään ja osoitteitaan. Sovellus näyttää myös ravintolan tiedot, aukioloajat ja lähialueen julkisen liikenteen yhteydet.

Frontend on React-sovellus, joka käyttää Viteä, React Routeria ja Tailwind CSS:ää. Express-palvelin tarjoaa `/api/v1`-rajapinnan ja palvelee tuotantokäytössä myös frontendin buildatun version. Tiedot ja käyttäjätunnistus tallennetaan Supabaseen.

## Rakenne

```text
client/
  src/components/       Käyttöliittymän komponentit, myös ylläpitonäkymät
  src/views/            Sovelluksen sivut
  src/hooks/            Omat hookit
  src/utils/            Apufunktiot
  src/lib/              Supabase-client
server/
  src/app.js            Express-palvelin ja frontendin tarjoilu
  src/api/routes/       API-reitit
  src/api/controllers/  Pyyntöjen käsittely
  src/api/models/       Supabase-kyselyt
  src/middlewares/      Tunnistautuminen, käyttöoikeudet ja virheenkäsittely
database/
  database-schema.sql    Koko skeema uudelle Supabase-projektille
  migrations/           Tietokannan migraatiot
```

## Käyttöönotto

Vite edellyttää Node.js-versiota `20.19+` tai `22.12+`.

Asenna riippuvuudet projektin juurihakemistossa:

```bash
npm install
```

Luo asetustiedostot esimerkkipohjista:

```text
client/.env.sample  -> client/.env
server/.env.sample  -> server/.env
```

Täytä Supabase-projektin osoite ja avaimet molempiin tiedostoihin. Frontend käyttää Supabasen julkaistavaa avainta. Palvelimen `SUPABASE_SERVICE_ROLE_KEY` tarvitaan tilausten luomiseen. Se on salainen: pidä se vain palvelimen asetuksissa äläkä lisää sitä frontendin asetuksiin tai versionhallintaan. Jos käytät kehitystietokantaa, aseta sekä frontendissä `VITE_USE_DEV_DB=true` että palvelimella `USE_DEV_DB=true` ja täytä vastaavat `VITE_DEV_*`- ja `DEV_*`-arvot.

Julkisen liikenteen reitti tarvitsee palvelimen asetuksen `DIGITRANSIT_DEVELOPER_API`.

Luo tyhjässä Supabase-projektissa tietokanta suorittamalla `database/database-schema.sql` SQL Editorissa. Tiedosto luo taulut, käyttöoikeudet, RLS-käytännöt, uuden käyttäjän triggerin ja oletusaukioloajat. Luo käyttäjä Supabase Authin kautta ja vaihda ylläpitäjäksi tarkoitetun käyttäjän rooli tiedoston lopussa olevalla SQL-komennolla.

`database/migrations/` sisältää aiempaan skeemaan tehtyjen muutosten migraatiot. Niitä käytetään olemassa olevan tietokannan päivittämiseen; uuteen tietokantaan riittää koottu skeematiedosto.

## Ajaminen

```bash
npm run dev      # Express (http://localhost:3000) ja Vite-kehityspalvelin
npm run build    # frontendin tuotantobuildi hakemistoon client/dist
npm start        # Express palvelee API:n ja client/dist:n
npm run lint     # ESLint
npm run docs     # JSDoc HTML -dokumentaatio lähdekoodista hakemistoon docs
```

Vite välittää kehitystilassa `/api`-pyynnöt Express-palvelimelle. Tuotantokäynnistystä varten suorita ensin `npm run build`. Palvelin käyttää `PORT`-ympäristömuuttujaa, jos se on asetettu; oletusportti on `3000`.
JSDoc käsittelee frontendin ja palvelimen JavaScript- ja JSX-lähdekoodin; dokumentaation aloitussivu luodaan tiedostoon `docs/index.html`.

## Testit

Playwrightin selaintestit ajetaan komennolla:

```bash
npx playwright install chromium  # suorita kerran uuden ympäristön alustuksessa
npm run test:e2e
```

Testit käynnistävät Viten erillisessä osoitteessa `http://127.0.0.1:4173`. Ne käyttävät kiinteitä vastauksia `/api/v1/products`-rajapinnalle ja Supabase Authin rekisteröitymis- ja kirjautumispyynnöille. Muut API-pyynnöt sekä kaikki muut kuin paikalliselle Vite-palvelimelle osoitetut selainpyynnöt estetään. Näin testit eivät tarvitse Supabase-asetuksia eivätkä muuta tietokannan tai oikeiden käyttäjien tietoja. Rekisteröitymistesti varmistaa käyttöliittymän vahvistusviestin ja vahvistamattoman kirjautumisen virheen; se ei testaa oikean vahvistussähköpostin lähettämistä tai Supabasen toimintaa.

Read-only API-testit ajetaan erikseen komennolla `npm run test:api:readonly`. Ne käynnistävät Express-palvelimen porttiin `3100` ja tekevät vain `GET`-pyyntöjä `/api/v1/health`- ja `/api/v1/products`-reiteille; jälkimmäinen lukee tuotteet kehitystietokannasta. Aseta ensin `DEV_SUPABASE_URL` ja `DEV_SUPABASE_ANON_KEY` tiedostoon `server/.env`. Testikonfiguraatio valitsee kehitystietokannan, estää testin käynnistymisen, jos kehitys- ja tuotantotietokannan projektitunnisteet ovat samat, ja jättää service role -avaimen pois testipalvelimelta. Testit eivät kirjoita tietokantaan. Ne lukevat oikeaa kehitystietokantaa, joten testidatan sisältö voi vaikuttaa palautettuihin riveihin.

## Hakukoneoptimointi

Frontendin perustiedot ja sosiaalisen median metatiedot ovat tiedostossa `client/index.html`. Tiedosto `client/public/robots.txt` sallii julkisten sivujen indeksoinnin ja rajaa pois tilin, ostoskorin, tilausten ja API:n polut. Aseta mahdollinen canonical-osoite ja sivustokartta vasta, kun julkinen verkkotunnus on tiedossa.

## API

Kaikki reitit alkavat osoitteella `/api/v1`. Julkisia reittejä voi käyttää ilman kirjautumista. Kirjautumista vaativat reitit hyväksyvät Supabase access tokenin otsakkeessa `Authorization: Bearer <token>`. Ylläpidon reitit vaativat lisäksi ylläpitäjän käyttöoikeuden.

| Reitti | Käyttöoikeus |
| --- | --- |
| `GET /health` | Julkinen |
| `GET /products` | Julkinen |
| `GET /products/admin` | Ylläpitäjä |
| `POST /products`, `PUT /products/:id`, `DELETE /products/:id` | Ylläpitäjä |
| `GET /lunch-menu?date=YYYY-MM-DD&category=...` | Julkinen |
| `POST /lunch-menu`, `PUT /lunch-menu/:id`, `DELETE /lunch-menu/:id` | Ylläpitäjä |
| `GET /opening-hours` | Julkinen |
| `PUT /opening-hours/:day` | Ylläpitäjä |
| `GET /public-transit` | Julkinen |
| `GET /addresses`, `POST /addresses`, `PUT /addresses/:id`, `DELETE /addresses/:id` | Kirjautunut käyttäjä, omat osoitteet |
| `GET /orders` | Kirjautunut käyttäjä, omat tilaukset |
| `POST /orders` | Kirjautunut käyttäjä |
| `GET /orders/admin`, `PATCH /orders/:id/status` | Ylläpitäjä |

API-virheiden vastausmuoto on `{"error": {"message": "...", "status": 400}}`.
