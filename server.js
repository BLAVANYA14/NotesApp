const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// DB connection
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "Lavanya@2005",
  database: "notesdb"
});

db.connect(err => {
  if (err) throw err;
  console.log("MySQL Connected");
});


// ➕ Add note
app.post("/notes", (req, res) => {
  const { title, content } = req.body;

  db.query(
    "INSERT INTO notes (title, content) VALUES (?, ?)",
    [title, content],
    (err, result) => {
      if (err) throw err;
      res.json({ id: result.insertId });
    }
  );
});


// 📄 Get all notes
app.get("/notes", (req, res) => {
  db.query("SELECT * FROM notes ORDER BY id DESC", (err, result) => {
    if (err) throw err;
    res.json(result);
  });
});

//Get specific note
app.get("/notes/:id", (req, res) => {
  const id = req.params.id;

  db.query(
    "SELECT * FROM notes WHERE id = ?",
    [id],
    (err, result) => {
      if (err) return res.status(500).json(err);

      if (result.length === 0) {
        return res.status(404).json({ message: "Note not found" });
      }

      res.json(result[0]);
    }
  );
});

// 🔍 Search
app.get("/search", (req, res) => {
  const q = req.query.q;

  db.query(
    "SELECT * FROM notes WHERE title LIKE ? OR content LIKE ?",
    [`%${q}%`, `%${q}%`],
    (err, result) => {
      if (err) throw err;
      res.json(result);
    }
  );
});


// ✏️ Update
app.put("/notes/:id", (req, res) => {
  const { title, content } = req.body;

  db.query(
    "UPDATE notes SET title=?, content=? WHERE id=?",
    [title, content, req.params.id],
    (err) => {
      if (err) throw err;
      res.json({ message: "updated" });
    }
  );
});


// 🗑 Delete
app.delete("/notes/:id", (req, res) => {
  db.query(
    "DELETE FROM notes WHERE id=?",
    [req.params.id],
    (err) => {
      if (err) throw err;
      res.json({ message: "deleted" });
    }
  );
});


app.listen(3000, () => console.log("Server running on http://localhost:3000"));