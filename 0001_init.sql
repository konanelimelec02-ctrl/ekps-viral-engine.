CREATE TABLE IF NOT EXISTS posts (
  id TEXT PRIMARY KEY,
  topic TEXT NOT NULL,
  audience TEXT NOT NULL,
  tone TEXT NOT NULL,
  draft TEXT NOT NULL,
  hashtags TEXT NOT NULL,
  score INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS performance (
  id TEXT PRIMARY KEY,
  post_id TEXT NOT NULL,
  reach INTEGER NOT NULL DEFAULT 0,
  reactions INTEGER NOT NULL DEFAULT 0,
  comments INTEGER NOT NULL DEFAULT 0,
  shares INTEGER NOT NULL DEFAULT 0,
  recorded_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(post_id) REFERENCES posts(id)
);

CREATE TABLE IF NOT EXISTS knowledge_terms (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category TEXT NOT NULL,
  term TEXT NOT NULL,
  language TEXT NOT NULL DEFAULT 'fr',
  region TEXT NOT NULL DEFAULT 'CI',
  weight REAL NOT NULL DEFAULT 1.0,
  UNIQUE(category, term, language, region)
);

CREATE INDEX IF NOT EXISTS idx_posts_created_at ON posts(created_at);
CREATE INDEX IF NOT EXISTS idx_knowledge_category ON knowledge_terms(category);
