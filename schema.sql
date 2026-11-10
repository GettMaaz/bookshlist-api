CREATE TABLE IF NOT EXISTS wishlists (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name TEXT NOT NULL,
    owner TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS books (
    key TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    author_name TEXT[],
    cover_i INTEGER
);

CREATE TABLE IF NOT EXISTS wishlist_books (
    wishlist_id INTEGER REFERENCES wishlists(id) ON DELETE CASCADE,
    book_key TEXT REFERENCES books(key),
    PRIMARY KEY (wishlist_id, book_key)
);