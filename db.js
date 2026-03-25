const path = require("path");
const sqlite3 = require("sqlite3").verbose();

const dbPath = path.join(__dirname, "data", "lostfound.db");
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      category TEXT NOT NULL,
      location TEXT NOT NULL,
      date TEXT NOT NULL,
      contact TEXT NOT NULL,
      image TEXT,
      created_at TEXT NOT NULL
    )
  `);
});
// Add image column if it doesn't exist (safe to run even if column already exists)
db.run("ALTER TABLE items ADD COLUMN image TEXT", (err) => {
  // ignore error if column already exists
});
db.run("ALTER TABLE items ADD COLUMN image TEXT", () => {});


module.exports = db;
