CREATE TABLE IF NOT EXISTS access_keys (
  digest TEXT PRIMARY KEY, project TEXT NOT NULL, owner TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('read','write'))
);
CREATE TABLE IF NOT EXISTS media (
  id TEXT PRIMARY KEY, project TEXT NOT NULL, owner TEXT NOT NULL,
  mime TEXT NOT NULL, bytes INTEGER NOT NULL, caption TEXT NOT NULL,
  approval TEXT NOT NULL DEFAULT 'Review required',
  state TEXT NOT NULL CHECK(state IN ('uploading','ready','deleting')),
  created TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS library ON media(project, owner, state, created);
