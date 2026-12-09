# RaffiAla – lounasravintola

Ravintolan verkkosovellus, jossa asiakkaat voivat selata ruokalistaa ja lounaslistaa, tehdä tilauksia sekä hallita käyttäjätiliään ja osoitteitaan. Sovellus näyttää myös ravintolan tiedot, aukioloajat ja lähialueen julkisen liikenteen yhteydet.

Frontend on React-sovellus, joka käyttää Viteä, React Routeria ja Tailwind CSS:ää. Express-palvelin tarjoaa `/api/v1`-rajapinnan ja palvelee tuotantokäytössä myös frontendin buildatun version. Tiedot ja käyttäjätunnistus tallennetaan Supabaseen.

## Kohderyhmä

Sovellus on suunnattu ravintolan nykyisille ja uusille asiakkaille, jotka etsivät tietoa ravintolan tarjonnasta verkosta. Sivusto tarjoaa mahdollisuuden kuljetus- sekä noutotilauksiin, ja palvelee erityisesti lounasasiakkaita jotka haluavat tarkistaa päivän lounaslistan ja aukioloajat nopeasti mobiililaitteella.

## Linkit dokumentaatioon:

[JSDoc](https://koulutehtavat.sugardeth.com/docs/)

[Mockup](https://koulutehtavat.sugardeth.com/docs/mockup.png)

[Sitemap/Wireframe](https://koulutehtavat.sugardeth.com/docs/sitemap.png)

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

Asenna riippuvuudet projektin juurihakemistossa:

```bash
npm install
```

Luo asetustiedostot esimerkkipohjista:

```text
client/.env.sample  -> client/.env
server/.env.sample  -> server/.env
```

Täytä Supabase-projektin osoite ja avaimet molempiin tiedostoihin. Frontend käyttää Supabasen julkaistavaa avainta. Palvelimen `SUPABASE_SERVICE_ROLE_KEY` on salainen: pidä se vain palvelimen asetuksissa äläkä lisää sitä frontendin asetuksiin tai versionhallintaan. Jos käytät kehitystietokantaa, aseta sekä frontendissä `VITE_USE_DEV_DB=true` että palvelimella `USE_DEV_DB=true` ja täytä vastaavat `VITE_DEV_*`- ja `DEV_*`-arvot.

Julkisen liikenteen reitti tarvitsee palvelimen asetuksen `DIGITRANSIT_DEVELOPER_API`.

Luo tyhjässä Supabase-projektissa tietokanta suorittamalla `database/database-schema.sql` SQL Editorissa. Tiedosto luo taulut, käyttöoikeudet, RLS-käytännöt, uuden käyttäjän triggerin ja oletusaukioloajat. Luo käyttäjä Supabase Authin kautta ja vaihda ylläpitäjäksi tarkoitetun käyttäjän rooli tiedoston lopussa olevalla SQL-komennolla.

`database/migrations/` sisältää aiempaan skeemaan tehtyjen muutosten migraatiot. Niitä käytetään olemassa olevan tietokannan päivittämiseen; uuteen tietokantaan riittää koottu skeematiedosto.

## Ajaminen

```bash
npm run dev      # Express (http://localhost:3000) ja Vite-kehityspalvelin
npm run build    # frontendin tuotantobuildi hakemistoon client/dist
npm start        # Express palvelee API:n ja client/dist:n
npm run lint     # ESLint
npm run docs     # JSDoc HTML -dokumentaatio hakemistoon docs
```

Vite välittää kehitystilassa `/api`-pyynnöt Express-palvelimelle. Tuotantokäynnistystä varten suorita ensin `npm run build`. Palvelin käyttää `PORT`-ympäristömuuttujaa, jos se on asetettu; oletusportti on `3000`.

JSDoc-dokumentaation voi generoida asennuksen jälkeen komennolla `npm run docs`. Se käsittelee frontendin ja palvelimen JavaScript- ja JSX-lähdekoodin; HTML-aloitussivu luodaan tiedostoon `docs/index.html`.

## Julkaisu

Sovellus on julkaistu Azureen osoitteeseen <https://ryhma2.swedencentral.cloudapp.azure.com/>.

## Hakukoneoptimointi

Frontendin perustiedot ja sosiaalisen median metatiedot ovat tiedostossa `client/index.html`. Tiedosto `client/public/robots.txt` sallii julkisten sivujen indeksoinnin ja rajaa pois tilin, ostoskorin, tilausten ja API:n polut. Canonical-osoite ja sivustokartta asetetaan vasta, kun julkinen verkkotunnus on toteutettu.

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
