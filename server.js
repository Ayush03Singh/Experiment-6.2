// ================================
// JWT Authentication Banking API
// ================================

const express = require("express");
const jwt = require("jsonwebtoken");
const bodyParser = require("body-parser");

const app = express();
app.use(bodyParser.json());

// Secret key (use environment variable in real apps)
const SECRET_KEY = "supersecretbankkey";

// Hardcoded user credentials
const USER = {
  username: "user1",
  password: "password123",
};

// Mock account data
let account = {
  balance: 1000,
};

// ================================
// 1️⃣ LOGIN ROUTE (Public)
// ================================
app.post("/login", (req, res) => {
  const { username, password } = req.body;

  if (username === USER.username && password === USER.password) {
    const token = jwt.sign({ username }, SECRET_KEY, { expiresIn: "1h" });
    return res.status(200).json({ token });
  } else {
    return res.status(401).json({ message: "Invalid username or password" });
  }
});

// ================================
// 2️⃣ AUTHENTICATION MIDDLEWARE
// ================================
function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1]; // "Bearer <token>"

  if (!token) return res.status(401).json({ message: "Token missing" });

  jwt.verify(token, SECRET_KEY, (err, user) => {
    if (err) return res.status(403).json({ message: "Invalid or expired token" });
    req.user = user;
    next();
  });
}

// ================================
// 3️⃣ PROTECTED BANKING ROUTES
// ================================
app.get("/balance", authenticateToken, (req, res) => {
  res.status(200).json({ balance: account.balance });
});

app.post("/deposit", authenticateToken, (req, res) => {
  const { amount } = req.body;
  if (!amount || amount <= 0)
    return res.status(400).json({ message: "Invalid deposit amount" });

  account.balance += amount;
  res.status(200).json({
    message: `Deposited $${amount}`,
    newBalance: account.balance,
  });
});

app.post("/withdraw", authenticateToken, (req, res) => {
  const { amount } = req.body;
  if (!amount || amount <= 0)
    return res.status(400).json({ message: "Invalid withdrawal amount" });

  if (amount > account.balance)
    return res.status(400).json({ message: "Insufficient balance" });

  account.balance -= amount;
  res.status(200).json({
    message: `Withdrew $${amount}`,
    newBalance: account.balance,
  });
});

// ================================
// 4️⃣ START SERVER
// ================================
const PORT = 3000;
app.listen(PORT, () =>
  console.log(`🚀 Banking API running securely at http://localhost:${PORT}`)
);
