// Import required modules
const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const { v4: uuidv4 } = require("uuid");

const app = express();
app.use(cors());
app.use(express.json());

// MySQL connection
const db = mysql.createConnection({
  host: "localhost",
  user: "root",        // change if your MySQL username is different
  password: "",        // enter your MySQL password if any
  database: "tutorarc_db",
});

db.connect(err => {
  if (err) throw err;
  console.log("✅ MySQL connected");
});

// POST: Create new session
app.post("/api/start-session", (req, res) => {
  const { type } = req.body;
  const unique_id = uuidv4();  // generate unique ID
  const userurl = `http://localhost:5173/session/${unique_id}`; // frontend link

  const sql = "INSERT INTO live_sessions (type, unique_id, userurl) VALUES (?, ?, ?)";
  db.query(sql, [type, unique_id, userurl], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Database error" });
    }
    res.json({ message: "Session created successfully", unique_id, userurl });
  });
});

// GET: Fetch session by unique_id
app.get("/api/session/:unique_id", (req, res) => {
  const { unique_id } = req.params;
  const sql = "SELECT * FROM live_sessions WHERE unique_id = ?";
  db.query(sql, [unique_id], (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Database error" });
    }
    if (results.length > 0) {
      res.json(results[0]);
    } else {
      res.status(404).json({ message: "Session not found" });
    }
  });
});

app.listen(5000, () => console.log("🚀 Server running on port 5000"));
