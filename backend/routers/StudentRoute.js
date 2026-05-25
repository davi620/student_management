const express = require("express");
const router = express.Router();
const db = require("../config/db");

// ADD STUDENT
router.post("/students", (req, res) => {
  const data = req.body;

  const sql = "INSERT INTO students SET ?";

  db.query(sql, data, (err, result) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Student added successfully" });
  });
});

// GET ALL STUDENTS
router.get("/students", (req, res) => {
  const sql = "SELECT * FROM students";

  db.query(sql, (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
});

// DELETE STUDENT
router.delete("/students/:id", (req, res) => {
  const sql = "DELETE FROM students WHERE id = ?";

  db.query(sql, [req.params.id], (err, result) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Student deleted" });
  });
});

// UPDATE STUDENT
router.put("/students/:id", (req, res) => {
  const sql = "UPDATE students SET ? WHERE id = ?";

  db.query(sql, [req.body, req.params.id], (err, result) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Student updated" });
  });
});

module.exports = router;