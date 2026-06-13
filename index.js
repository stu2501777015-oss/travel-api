const express = require("express");
const cors = require("cors");
const sqlite3 = require("sqlite3").verbose();

const app = express();

app.use(cors());
app.use(express.json());

const db = new sqlite3.Database("travel.db");

db.run(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL
  )
`);
db.run(`
CREATE TABLE IF NOT EXISTS destinations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    country TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL
)
`);

app.get("/", (req, res) => {
  res.send("Travel API with database is working");
});

app.post("/register", (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }

  db.run(
    "INSERT INTO users (username, email, password) VALUES (?, ?, ?)",
    [username, email, password],
    function (err) {
      if (err) {
        return res.status(400).json({ message: "Email already exists" });
      }

      res.json({
        message: "User registered successfully",
        userId: this.lastID
      });
    }
  );
 
});

app.post("/login", (req, res) => {
  const { email, password } = req.body;

  db.get(
    "SELECT * FROM users WHERE email = ? AND password = ?",
    [email, password],
    (err, user) => {
      if (err) {
        return res.status(500).json({ message: "Database error" });
      }

      if (!user) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      res.json({
        message: "Login successful",
        userId: user.id,
        username: user.username
      });
    }
  );
});
app.post("/destinations", (req, res) => {
  const { name, country, description, price } = req.body;

  if (!name || !country || !price) {
    return res.status(400).json({ message: "Name, country and price are required" });
  }

  db.run(
    "INSERT INTO destinations (name, country, description, price) VALUES (?, ?, ?, ?)",
    [name, country, description, price],
    function (err) {
      if (err) {
        return res.status(500).json({ message: "Database error" });
      }

      res.json({
        message: "Destination created successfully",
        destinationId: this.lastID
      });
    }
  );
});
app.get("/destinations", (req, res) => {
  db.all(
    "SELECT * FROM destinations",
    [],
    (err, rows) => {
      if (err) {
        return res.status(500).json({
          message: "Database error"
        });
      }

      res.json(rows);
    }
  );
});
app.get("/destinations", (req, res) => {
  db.all("SELECT * FROM destinations", [], (err, rows) => {
    if (err) {
      return res.status(500).json({
        message: "Database error"
      });
    }

    res.json(rows);
  });
});
app.delete("/destinations/:id", (req, res) => {
  const id = req.params.id;

  db.run(
    "DELETE FROM destinations WHERE id = ?",
    [id],
    function (err) {
      if (err) {
        return res.status(500).json({
          message: "Database error"
        });
      }

      res.json({
        message: "Destination deleted successfully"
      });
    }
  );
});
app.put("/destinations/:id", (req, res) => {
  const id = req.params.id;
  const { name, country, description, price } = req.body;

  if (!name || !country || !price) {
    return res.status(400).json({
      message: "Name, country and price are required"
    });
  }

  db.run(
    "UPDATE destinations SET name = ?, country = ?, description = ?, price = ? WHERE id = ?",
    [name, country, description, price, id],
    function (err) {
      if (err) {
        return res.status(500).json({
          message: "Database error"
        });
      }

      res.json({
        message: "Destination updated successfully"
      });
    }
  );
});
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});