CREATE TABLE
    products (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        price INTEGER NOT NULL CHECK (price >= 0),
        stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
        image TEXT
    );

CREATE TABLE
    transactions (
        id TEXT PRIMARY KEY,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now (),
        subtotal INTEGER NOT NULL CHECK (subtotal >= 0),
        tax INTEGER NOT NULL CHECK (tax >= 0),
        total INTEGER NOT NULL CHECK (total >= 0),
        paid INTEGER NOT NULL CHECK (paid >= 0),
        change INTEGER NOT NULL CHECK (change >= 0)
    );

CREATE TABLE
    transaction_items (
        id SERIAL PRIMARY KEY,
        transaction_id TEXT NOT NULL REFERENCES transactions (id) ON DELETE CASCADE,
        product_id INTEGER NOT NULL REFERENCES products (id),
        name TEXT NOT NULL,
        price INTEGER NOT NULL CHECK (price >= 0),
        quantity INTEGER NOT NULL CHECK (quantity > 0),
        subtotal INTEGER NOT NULL CHECK (subtotal >= 0)
    );

CREATE SEQUENCE IF NOT EXISTS trx_seq START WITH 1;

SELECT setval(
    'trx_seq',
    COALESCE(
        (
            SELECT MAX(CAST(SUBSTRING(id FROM 5) AS INTEGER))
            FROM transactions
            WHERE id ~ '^TRX-[0-9]+$'
        ),
        0
    ) + 1,
    false
);