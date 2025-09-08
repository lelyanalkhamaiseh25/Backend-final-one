import express from "express";
import db from "../db.js";
const router = express.Router();

// Add product to cart (adds the chosen quantity; if exists, increments by that amount)
router.post("/cart", async (req, res) => {
    const { email, product_id, quantity } = req.body;

    // fall back to 1 if frontend didn't send it
    const qty = Number(quantity) > 0 ? Number(quantity) : 1;

    try {
        // check if item already in cart
        const existing = await db.query(
            "SELECT quantity FROM carts WHERE user_email = $1 AND product_id = $2",
            [email, product_id]
        );

        if (existing.rows.length > 0) {
            // increment by chosen qty
            await db.query(
                "UPDATE carts SET quantity = quantity + $1 WHERE user_email = $2 AND product_id = $3",
                [qty, email, product_id]
            );
        } else {
            // insert with chosen qty
            await db.query(
                "INSERT INTO carts (user_email, product_id, quantity) VALUES ($1, $2, $3)",
                [email, product_id, qty]
            );
        }

        const cart = await db.query(
            "SELECT p.*, c.quantity FROM carts c JOIN products p ON c.product_id = p.id WHERE c.user_email = $1",
            [email]
        );
        res.status(201).json(cart.rows);
    } catch (err) {
        console.error("POST /cart error:", err);
        res.status(500).json({ message: err.message });
    }
});

// Get cart by user email
router.get("/cart/:email", async (req, res) => {
    try {
        const result = await db.query(
            "SELECT p.*, c.quantity FROM carts c JOIN products p ON c.product_id = p.id WHERE c.user_email = $1",
            [req.params.email]
        );
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Update quantity
router.put("/cart/:id", async (req, res) => {
    const { email, quantity } = req.body;
    try {
        await db.query(
            "UPDATE carts SET quantity = $1 WHERE user_email = $2 AND product_id = $3",
            [quantity, email, req.params.id]
        );
        const cart = await db.query(
            "SELECT p.*, c.quantity FROM carts c JOIN products p ON c.product_id = p.id WHERE c.user_email = $1",
            [email]
        );
        res.json(cart.rows);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Delete product from cart
router.delete("/cart/:id", async (req, res) => {
    const { email } = req.body;
    try {
        await db.query(
            "DELETE FROM carts WHERE user_email = $1 AND product_id = $2",
            [email, req.params.id]
        );
        const cart = await db.query(
            "SELECT p.*, c.quantity FROM carts c JOIN products p ON c.product_id = p.id WHERE c.user_email = $1",
            [email]
        );
        res.json(cart.rows);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

export default router;
