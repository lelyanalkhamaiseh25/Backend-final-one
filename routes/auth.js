import express from "express";
import db from "../db.js";
const router = express.Router();

// ✅ Signup
router.post("/signup", async (req, res) => {
    const { email, password, confirmPassword, fullName, role } = req.body;

    // check confirm password
    if (password !== confirmPassword) {
        return res.status(400).json({ message: "Passwords do not match" });
    }

    try {
        // check if user exists
        const exists = await db.query("SELECT * FROM users WHERE email = $1", [email]);
        if (exists.rows.length > 0) {
            return res.status(400).json({ message: "User already exists" });
        }

        // insert new user with full name
        const result = await db.query(
            "INSERT INTO users (email, password, role, full_name) VALUES ($1, $2, $3, $4) RETURNING email, role, full_name",
            [email, password, role, fullName]
        );

        res.status(201).json({ user: result.rows[0] });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// ✅ Login
router.post("/login", async (req, res) => {
    const { email, password } = req.body;
    try {
        const result = await db.query(
            "SELECT email, role, full_name FROM users WHERE email = $1 AND password = $2",
            [email, password]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        res.json({ user: result.rows[0] });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

export default router;
