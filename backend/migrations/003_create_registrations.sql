CREATE TABLE IF NOT EXISTS registrations (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    
    member_id INTEGER NOT NULL
        REFERENCES members(id) ON DELETE CASCADE,

    event_id INTEGER NOT NULL
        REFERENCES events(id) ON DELETE CASCADE,

    status VARCHAR(20) NOT NULL DEFAULT 'confirmed',

    registered_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    UNIQUE (member_id, event_id),

    CHECK (status IN ('confirmed', 'cancelled'))
);