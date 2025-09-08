import express from "express";
import db from "../db.js";
import adminAuth from "../middleware/adminAuth.js";

const router = express.Router();

// Get all products
router.get("/", async (req, res) => {
    try {
        const result = await db.query("SELECT * FROM products ORDER BY id");
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Add product (admin only)
router.post("/", adminAuth, async (req, res) => {
    const { name, price, description, img } = req.body;
    try {
        const result = await db.query(
            "INSERT INTO products (name, price, description, img) VALUES ($1, $2, $3, $4) RETURNING *",
            [name, price, description, img]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Update product (admin only)
router.put("/:id", adminAuth, async (req, res) => {
    const { name, price, description, img } = req.body;
    try {
        const result = await db.query(
            "UPDATE products SET name = $1, price = $2, description = $3, img = $4 WHERE id = $5 RETURNING *",
            [name, price, description, img, req.params.id]
        );
        result.rows.length > 0
            ? res.json(result.rows[0])
            : res.status(404).json({ message: "Product not found" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Delete product (admin only)
router.delete("/:id", adminAuth, async (req, res) => {
    try {
        const result = await db.query("DELETE FROM products WHERE id = $1 RETURNING *", [req.params.id]);
        result.rows.length > 0
            ? res.json({ deleted: result.rows[0] })
            : res.status(404).json({ message: "Product not found" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

export default router;
