-- Run these statements after schema migration. The password uses PostgreSQL's pgcrypto crypt function to
-- keep the admin credentials secure.

INSERT INTO users (name, email, password, role, referral_code)
VALUES (
  'Madora Gate Admin',
  'admin@madora.gate',
  crypt('Admin123!', gen_salt('bf', 12)),
  'admin',
  'MG-ADMIN'
)
ON CONFLICT (email) DO NOTHING;
