import { Request, Response } from "express";
import pool from "../config/db";

// ✅ Add or update rating
export const submitRating = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { storeId } = req.params;
    const { rating } = req.body;

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ message: "Rating must be 1-5" });
    }

    const query = `
      INSERT INTO ratings (store_id, user_id, rating)
      VALUES ($1, $2, $3)
      ON CONFLICT (store_id, user_id)
      DO UPDATE SET rating = EXCLUDED.rating, updated_at = NOW()
      RETURNING *;
    `;

    const result = await pool.query(query, [storeId, userId, rating]);
    res.json({ message: "Rating saved", rating: result.rows[0] });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
