# bookshlist-api

REST API pro BookShlist (wishlisty s knihami). Frontend běží zvlášť
(CORS je povolený jen pro http://localhost:5173 a https://bookshlist.vercel.app).

## Stack
- Node.js 22, CommonJS (`require`), Express 5
- PostgreSQL přes `pg` (`Pool`), dotazy parametrizované (`$1, $2`)
- Celé API je v `index.js`, schéma DB v `schema.sql`

## Příkazy
- Instalace: `npm install`
- Start: `node --env-file=.env index.js` (port 3000)
  - Bez `--env-file` se `.env` nenačte (dotenv není nainstalovaný) a `DB_PASSWORD` bude `undefined`.
- Schéma DB: `psql -U jakub -h localhost -d bookshlist -f schema.sql`
  - Lze spustit opakovaně (tabulky vznikají přes `IF NOT EXISTS`), ale existující tabulku tím nezměníš.
- Testy ani lint nejsou (`npm test` jen vypíše chybu)

## Konfigurace
- `.env` je v `.gitignore`, obsahuje `DB_PASSWORD`. Nikdy necommitovat.
- DB: pokud existuje proměnná prostředí `DATABASE_URL` (na Renderu s Neonem), použije se jako `connectionString`, jinak výchozí lokální hodnoty: localhost, uživatel `jakub`, databáze `bookshlist`, heslo z `DB_PASSWORD`
