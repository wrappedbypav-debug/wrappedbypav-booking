CREATE TABLE IF NOT EXISTS appointment_slots (
  starts_at TEXT PRIMARY KEY,
  ends_at TEXT NOT NULL CHECK (ends_at > starts_at)
);
