CREATE TABLE IF NOT EXISTS payments (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    event_id INTEGER NOT NULL
        REFERENCES events(id) ON DELETE RESTRICT,

    member_id INTEGER
        REFERENCES members(id) ON DELETE SET NULL,

    amount NUMERIC(10, 2) NOT NULL,

    payment_method VARCHAR(20) NOT NULL,

    category VARCHAR(20) NOT NULL,

    status VARCHAR(20) NOT NULL DEFAULT 'pending',

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    confirmed_at TIMESTAMPTZ,

    CHECK (amount BETWEEN 0.01 AND 99999999.99),

    CHECK (payment_method IN ('zelle', 'venmo', 'cash')),

    CHECK (category IN ('ticket', 'food')),

    CHECK (status IN ('pending', 'confirmed', 'rejected')),

    CHECK (
        (status = 'confirmed' AND confirmed_at IS NOT NULL)
        OR
        (status != 'confirmed' AND confirmed_at IS NULL)
    )
);

CREATE INDEX IF NOT EXISTS idx_payments_event_status
ON payments (event_id, status);