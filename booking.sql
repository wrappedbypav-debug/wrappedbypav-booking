CREATE TABLE IF NOT EXISTS bookings (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','declined','cancelled')),
  name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT NOT NULL,
  make TEXT NOT NULL, model TEXT NOT NULL, year TEXT NOT NULL,
  services TEXT NOT NULL, notes TEXT NOT NULL, preferred_date TEXT NOT NULL,
  starts_at TEXT, ends_at TEXT,
  CHECK (status <> 'approved' OR (starts_at IS NOT NULL AND ends_at > starts_at))
);
CREATE INDEX IF NOT EXISTS booking_queue ON bookings(status, created_at DESC);
CREATE INDEX IF NOT EXISTS booking_appointments ON bookings(starts_at, ends_at) WHERE status = 'approved';

