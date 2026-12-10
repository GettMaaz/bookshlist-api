# BookShlist API

REST API for [BookShlist](https://github.com/GettMaaz/bookshlist), a book wishlist app. It stores wishlists and the books in them in PostgreSQL.

**Live app:** [bookshlist.vercel.app](https://bookshlist.vercel.app)

## Tech Stack

- Node.js + Express
- PostgreSQL (`pg`)
- Hosting: Render (API) and Neon (database)

## How guest access works

There are no accounts. The frontend generates a random ID for each browser and sends it as `owner` with every request. The API only returns and changes data that belongs to that `owner`. If a wishlist doesn't exist or belongs to someone else, the API answers with the same `404`, so it doesn't reveal whether the ID exists.

This is a simple guest mode, not real authentication: anyone who knows an `owner` ID can access that guest's lists.

## Endpoints

`owner` is required on every data endpoint: in the JSON body for `POST` and `PATCH`, in the query string (`?owner=...`) for `GET` and `DELETE`.

| Method | Path | Description |
|--------|------|-------------|
| GET | `/ping` | Health check |
| GET | `/wishlists?owner=` | List the owner's wishlists |
| POST | `/wishlists` | Create a wishlist. Body: `name`, `owner` |
| GET | `/wishlists/:id?owner=` | Get one wishlist |
| PATCH | `/wishlists/:id` | Rename a wishlist. Body: `name`, `owner` |
| DELETE | `/wishlists/:id?owner=` | Delete a wishlist |
| GET | `/wishlists/:id/books?owner=` | List the books in a wishlist |
| POST | `/wishlists/:id/books` | Add a book. Body: `key`, `title`, `owner` (required), `author_name`, `cover_i` (optional) |
| DELETE | `/wishlists/:id/books/:key?owner=` | Remove a book from a wishlist |

Status codes: `400` for missing required fields, `404` when the wishlist doesn't exist or isn't yours, `409` when the book is already in the list.

## Running locally

Requirements: Node.js 20.6+ and PostgreSQL.

```bash
git clone https://github.com/GettMaaz/bookshlist-api.git
cd bookshlist-api
npm install
```

1. Create a database named `bookshlist` and run the schema:

```bash
psql -U jakub -h localhost -d bookshlist -f schema.sql
```

2. Create a `.env` file (it is in `.gitignore`):

```
DB_PASSWORD=your_local_password
```

3. Start the server:

```bash
node --env-file=.env index.js
```

The API runs on `http://localhost:3000` (set `PORT` to change it).

By default the API connects to a local database (host `localhost`, user `jakub`, database `bookshlist`, password from `DB_PASSWORD`). To use another database, set `DATABASE_URL` to a connection string instead.

## Deployment notes

- `DATABASE_URL` and `PORT` come from the environment on Render.
- Allowed CORS origins are listed in `index.js` (`http://localhost:5173` and `https://bookshlist.vercel.app`).
- The free Render plan puts the service to sleep when it isn't used, so the first request can take up to a minute.