import express from "express";
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();
const router = express.Router();

router.get("/random", async (req, res) => {
    try {
        // Build the API request
        const response = await axios.get(
            "https://sv443.net/jokeapi/v2/joke/Any?blacklistFlags=nsfw,racist",
            {
                headers: {
                    "x-api-key": process.env.JOKE_API_KEY, // ✅ even if not needed
                },
            }
        );

        res.json(response.data);
    } catch (err) {
        console.error("Joke API error:", err.message);
        res.status(500).json({ message: "Failed to fetch joke" });
    }
});

export default router;
