const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const studentRoutes = require('./routers/StudentRoute');

require('dotenv').config();
const app = express();
app.use(cors());
app.use(express.json());

app.get("/",(req,res)=>{
    res.send("backend is running");
});
const mysql = require('mysql2');
const bcrypt = require('bcryptjs');
const verifyToken = (req, res, next) => {
  const token = req.headers["authorization"];

  if (!token) {
    return res.status(403).json({ message: "No token provided" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid token" });
  }
};

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "student_management_system"
});

const registerHandler = (req, res) => {
    const {
        FullName,
        UserName,
        Email,
        Password,
        fullName,
        userName,
        email,
        password
    } = req.body;

    const newFullName = FullName || fullName;
    const newUserName = UserName || userName;
    const newEmail = Email || email;
    const newPassword = Password || password;

    if (!newFullName || !newUserName || !newEmail || !newPassword) {
        return res.status(400).json({ message: "All fields are required" });
    }

    const hashedPassword = bcrypt.hashSync(newPassword, 10);
    const sql = "INSERT INTO Users (FullName, UserName, Email, Password) VALUES (?, ?, ?, ?)";

    db.query(sql, [newFullName, newUserName, newEmail, hashedPassword], (err, results) => {
        if (err) {
            console.error("Error occurred while registering user:", err);
            return res.status(500).json({ message: "Error occurred while registering user" });
        }
        return res.status(201).json({ message: "User registered successfully" });
    });
};

app.post("/register", registerHandler);
app.post("/api/register", registerHandler);

const loginHandler = async (req, res) => {
  const { Email, Password, email, password } = req.body;
  const userEmail = Email || email;
  const userPassword = Password || password;

  if (!userEmail || !userPassword) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const sql = "SELECT * FROM Users WHERE Email = ?";

  db.query(sql, [userEmail], async (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });

    if (results.length === 0) {
      return res.status(400).json({ message: "User not found" });
    }

    const user = results[0];

    const isMatch = await bcrypt.compare(userPassword, user.Password);

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid password" });
    }

    const token = jwt.sign(
      { id: user.id, Email: user.Email },
      process.env.JWT_SECRET || "your-secret-key",
      { expiresIn: "1h" }
    );

    res.json({
      message: "Login successful",
      token,
      user: { id: user.id, Email: user.Email, FullName: user.FullName }
    });
  });
};

app.post("/login", loginHandler);
app.post("/api/login", loginHandler);
app.use('/api', studentRoutes);
const PORT = process.env.PORT || 5000;
app.listen(PORT,()=>{
    console.log(`Server is running on: http://localhost:${PORT}`);
});



