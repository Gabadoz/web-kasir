INSERT INTO
    products (id, name, price, stock, image)
VALUES
    (1, 'Kopi Hitam', 15000, 20, NULL),
    (2, 'Teh Manis', 10000, 30, NULL),
    (3, 'Nasi Goreng', 25000, 15, NULL),
    (4, 'Mie Goreng', 22000, 18, NULL),
    (5, 'Es Jeruk', 12000, 25, NULL),
    (6, 'Roti Bakar', 12000, 12, NULL) ON CONFLICT (id) DO NOTHING;

SELECT
    setval (
        pg_get_serial_sequence ('products', 'id'),
        COALESCE(
            (
                SELECT
                    MAX(id)
                FROM
                    products
            ),
            1
        )
    );