CREATE TABLE contact_messages (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name text,
    email text NOT NULL,
    message text NOT NULL,
    ip_address text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX contact_messages_ip_created_at_idx
    ON contact_messages (ip_address, created_at);

CREATE INDEX contact_messages_email_created_at_idx
    ON contact_messages (lower(email), created_at);
