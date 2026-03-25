const express = require("express");
const path = require("path");
const fs = require("fs");
const multer = require("multer");
const db = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));
app.use(express.static('public'));


app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

/* =========================
   UPLOADS FOLDER (AUTO CREATE)
========================= */
const uploadDir = path.join(__dirname, "public", "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

/* =========================
   MULTER (IMAGE UPLOAD)
========================= */
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // ✅ use uploadDir (guaranteed)
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/\s+/g, "_");
    const uniqueName = Date.now() + "-" + safeName;
    cb(null, uniqueName);
  },
});

const upload = multer({ storage });

/* =========================
   HOME
========================= */
app.get("/", (req, res) => {

  db.all("SELECT * FROM items WHERE type='lost' ORDER BY id DESC LIMIT 3", (err, lostItems) => {
    if (err) return res.status(500).send(err.message);

    db.all("SELECT * FROM items WHERE type='found' ORDER BY id DESC LIMIT 3", (err2, foundItems) => {
      if (err2) return res.status(500).send(err2.message);

      res.render("index", {
        lostItems: lostItems,
        foundItems: foundItems
      });

    });

  });

});

/* =========================
   POST ITEM
========================= */
app.get("/post", (req, res) => {
  res.render("post", { error: null });
});

app.post("/post", upload.single("image"), (req, res) => {
  if (!req.body) {
    return res.status(400).send("Form data not received. Check multer + enctype.");
  }

  const { type, title, description, category, location, date, contact } = req.body;
  const image = req.file ? req.file.filename : null;

  if (!type || !title || !description || !category || !location || !date || !contact) {
    return res.render("post", { error: "Please fill in all fields." });
  }

  db.run(
    `INSERT INTO items (type, title, description, category, location, date, contact, image, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [type, title, description, category, location, date, contact, image, new Date().toISOString()],
    (err) => {
      if (err) return res.status(500).send("DB Error: " + err.message);
      res.redirect(type === "lost" ? "/lost" : "/found");
    }
  );
});

/* =========================
   LIST PAGES
========================= */
app.get("/lost", (req, res) => {
  db.all("SELECT * FROM items WHERE type='lost' ORDER BY id DESC", (err, rows) => {
    if (err) return res.status(500).send("DB Error: " + err.message);
    res.render("list", { title: "Lost Items", items: rows });
  });
});

app.get("/found", (req, res) => {
  db.all("SELECT * FROM items WHERE type='found' ORDER BY id DESC", (err, rows) => {
    if (err) return res.status(500).send("DB Error: " + err.message);
    res.render("list", { title: "Found Items", items: rows });
  });
});

/* =========================
   SEARCH
========================= */
app.get("/search", (req, res) => {
  const q = (req.query.q || "").trim();

  if (!q) {
    return res.render("list", { title: "Search Results", items: [] });
  }

  db.all(
    `SELECT * FROM items
     WHERE title LIKE ?
        OR description LIKE ?
        OR category LIKE ?
        OR location LIKE ?
     ORDER BY id DESC`,
    [`%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`],
    (err, rows) => {
      if (err) return res.status(500).send("DB Error: " + err.message);
      res.render("list", { title: `Search Results for "${q}"`, items: rows });
    }
  );
});

/* =========================
   DETAIL PAGE
========================= */
app.get("/item/:id", (req, res) => {
  const id = req.params.id;

  db.get("SELECT * FROM items WHERE id = ?", [id], (err, row) => {
    if (err) return res.status(500).send("DB Error: " + err.message);
    if (!row) return res.status(404).send("Item not found.");
    res.render("detail", { item: row });
  });
});

/* =========================
   DELETE ITEM
========================= */
app.post("/item/:id/delete", (req, res) => {
  const id = req.params.id;

  db.get("SELECT type FROM items WHERE id = ?", [id], (err, row) => {
    if (err) return res.status(500).send("DB Error: " + err.message);
    if (!row) return res.status(404).send("Item not found.");

    db.run("DELETE FROM items WHERE id = ?", [id], (err2) => {
      if (err2) return res.status(500).send("DB Error: " + err2.message);
      res.redirect(row.type === "lost" ? "/lost" : "/found");
    });
  });
});

app.listen(PORT, () => {
  console.log(`Running: http://localhost:${PORT}`);
});
