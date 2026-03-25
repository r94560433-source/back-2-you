const path = require("path");
const fs = require("fs");
const sqlite3 = require("sqlite3").verbose();

// ✅ Ensure data folder exists
const dataDir = path.join(__dirname, "data");

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// ✅ Database path
const dbPath = path.join(dataDir, "lostfound.db");

// ✅ Connect database
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("Database error:", err.message);
  } else {
    console.log("✅ Connected to SQLite database");
  }
});

// ✅ Create table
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

module.exports = db;
    
