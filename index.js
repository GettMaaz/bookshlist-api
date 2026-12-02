const express = require('express')   // načti knihovnu Express
const cors = require('cors')
const { Pool } = require('pg')
const app = express()                // vytvoř aplikaci (server)

app.use(express.json())
app.use(cors({ origin: ['http://localhost:5173', 'https://bookshlist.vercel.app'] }))

const pool = new Pool(
  process.env.DATABASE_URL
  ? { connectionString: process.env.DATABASE_URL } 
  : {
    host: 'localhost',
    user: 'jakub',
    password: process.env.DB_PASSWORD,
    database: 'bookshlist',
   }
)

app.post('/wishlists', async (req, res) => {
  try {
    if(!req.body.name){
      return res.status(400).json({ error: 'name je povinne' })
    }
    if (!req.body.owner) {
      return res.status(400).json({ error: 'owner je povinny' })
    }
    const result = await pool.query(
      'INSERT INTO wishlists (name, owner) VALUES ($1, $2) RETURNING name, id',
      [req.body.name, req.body.owner]
    )
    res.status(201).json(result.rows[0])
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Chyba serveru' })
  }
})

app.post('/wishlists/:id/books', async (req, res) => {
  try {
    const {key, title, author_name, cover_i, owner} = req.body
    if(!key || !title || !owner) {
      return res.status(400).json({ error: 'Key, title a owner jsou povinne'})
    }
    const control = await pool.query(
      'SELECT id FROM wishlists WHERE id = $1 AND owner = $2',
      [req.params.id, owner]
    )
    if (control.rows.length === 0) {
      return res.status(404).json({ error: 'Wishlist nenalezen' })
    }
    await pool.query(
      'INSERT INTO books (key, title, author_name, cover_i) VALUES ($1, $2, $3, $4) ON CONFLICT (key) DO NOTHING',
    [key, title, author_name, cover_i]
    )
    const result = await pool.query(
      'INSERT INTO wishlist_books (wishlist_id, book_key) VALUES ($1, $2) ON CONFLICT (wishlist_id, book_key) DO NOTHING',
      [req.params.id, key]
    )
    if(result.rowCount === 0) {
      return res.status(409).json({ error: 'Wishlist knihu jiz obsahuje' })
    }
    res.status(201).json({ key, title,})
  } catch (err) {
    console.error(err)
    if (err.code === '22P02') {
      return res.status(400).json({ error: 'Id musi byt cislo'})
    }
    if (err.code === '23503') {
      return res.status(404).json({ error: 'Wishlist nenalezen' })
    }
    res.status(500).json({ error: 'Chyba serveru' })
  }
})

app.get('/ping', (req, res) => {     // když přijde GET na adresu /ping...
  res.json({ status: 'ok' })         // ...odpověz JSON objektem
})

app.get('/wishlists', async (req, res) => {
  try {
      const { owner } = req.query
      if (!owner) {
        return res.status(400).json({ error: 'owner je povinny' })
      }
      const result = await pool.query('SELECT id, name FROM wishlists WHERE owner = $1',
        [owner]
      )
      res.json(result.rows)
    } catch (err) {
      console.error(err)
      res.status(500).json({ error: 'Chyba serveru' })
    }
})

app.get('/wishlists/:id', async (req, res) => {
  try {
    if (!req.query.owner) {
      return res.status(400).json({ error: 'owner je povinny' })
    }
    const result = await pool.query(
      'SELECT id, name FROM wishlists WHERE id = $1 AND owner = $2',
      [req.params.id, req.query.owner]
    )
    if(result.rows.length === 0){
      return res.status(404).json({ error: 'Wishlist nenalezen' })
    }
    res.json(result.rows[0])
  } catch (err) {
    console.error(err)
    if (err.code === '22P02') {
      return res.status(400).json({ error: 'Id musi byt cislo' })
    }
    res.status(500).json({ error: 'Chyba serveru' })
  }
})

app.get('/wishlists/:id/books', async (req, res) => {
  try {
    if (!req.query.owner) {
      return res.status(400).json({ error: 'owner je povinny' })
    }
    const result = await pool.query(
      'SELECT b.* FROM wishlist_books AS wb JOIN books AS b ON wb.book_key = b.key JOIN wishlists AS w ON wb.wishlist_id = w.id WHERE wb.wishlist_id = $1 AND w.owner = $2',
      [req.params.id, req.query.owner]
    )
    res.json(result.rows)
  } catch (err) {
    console.error(err)
    if (err.code === '22P02') {
      return res.status(400).json({ error: 'Id musi byt cislo' })
    }
    res.status(500).json({ error: 'Chyba serveru' })
  }
})

app.patch('/wishlists/:id', async (req, res) => {
  try { 
    if(!req.body.name){
      return res.status(400).json({ error: 'Name je povinne' })
    }
    if (!req.body.owner) {
      return res.status(400).json({ error: 'owner je povinny' })
    }
    const result = await pool.query(
      'UPDATE wishlists SET name = $1 WHERE id = $2 AND owner = $3 RETURNING id, name',
      [req.body.name, req.params.id, req.body.owner]
    )
    if(result.rows.length === 0){
      return res.status(404).json({ error: 'Wishlist nenalezen' })
    }
    res.json(result.rows[0])
  } catch (err) {
    console.error(err)
    if (err.code === '22P02') { return res.status(400).json({ error: 'Id musi byt cislo'})}
    res.status(500).json({ error: 'Chyba serveru'})
  }
})

app.delete('/wishlists/:id', async (req, res) => {
  try {
    if (!req.query.owner) {
      return res.status(400).json({ error: 'owner je povinny' })
    }
    const result = await pool.query(
      'DELETE FROM wishlists WHERE id = $1 AND owner = $2',
      [req.params.id, req.query.owner]
    )
    if(result.rowCount === 0){
      return res.status(404).json({ error: 'wishlist nenalezen'})
    }
    res.status(204).send()
  } catch (err) {
    console.error(err)
    if (err.code === '22P02') {
      return res.status(400).json({ error: 'Id musi byt cislo' })
    }
    res.status(500).json({ error: 'Chyba serveru' })
  }
})

app.delete('/wishlists/:id/books/:key', async (req, res) => {
  try {
    if (!req.query.owner) {
      return res.status(400).json({ error: 'owner je povinny' })
    }
    const result = await pool.query(
      'DELETE FROM wishlist_books WHERE wishlist_id = $1 AND book_key = $2 AND wishlist_id IN (SELECT id FROM wishlists WHERE owner = $3)',
      [req.params.id, req.params.key, req.query.owner]
    )
    if(result.rowCount === 0){
      return res.status(404).json({ error: 'wishlist neobsahuje tuto knihu'})
    }
    res.status(204).send()
  } catch (err) {
    console.error(err)
    if (err.code === '22P02') {
      return res.status(400).json({ error: 'Id musi byt cislo' })
    }
    res.status(500).json({ error: 'Chyba serveru' })
  }
})

const PORT = process.env.PORT || 3000

app.listen(PORT, () => {             // spusť server na portu 3000
  console.log(`Server běží na portu ${PORT}`)
})