import { Request, Response } from "express";
import pool from "../config/db";

// ✅ Get all stores with avg rating + user’s rating
export const getStores = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;

    const query = `
      SELECT s.id, s.name, s.address,
        COALESCE(AVG(r.rating), 0)::numeric(2,1) AS avg_rating,
        (SELECT rating FROM ratings WHERE store_id = s.id AND user_id = $1) AS user_rating
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
      GROUP BY s.id
      ORDER BY s.name;
    `;

    const result = await pool.query(query, [userId]);
    res.json(result.rows);
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Search stores by name or address
export const searchStores = async (req: Request, res: Response) => {
  try {
    const { query } = req.query;
    const userId = (req as any).user.id;

    const sql = `
      SELECT s.id, s.name, s.address,
        COALESCE(AVG(r.rating), 0)::numeric(2,1) AS avg_rating,
        (SELECT rating FROM ratings WHERE store_id = s.id AND user_id = $2) AS user_rating
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
      WHERE s.name ILIKE '%' || $1 || '%' OR s.address ILIKE '%' || $1 || '%'
      GROUP BY s.id
      ORDER BY s.name;
    `;

    const result = await pool.query(sql, [query, userId]);
    res.json(result.rows);
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Get all stores for guests (no authentication required)
export const getGuestStores = async (req: Request, res: Response) => {
  try {
    const query = `
      SELECT s.id, s.name, s.address,
        COALESCE(AVG(r.rating), 0)::numeric(2,1) AS avg_rating
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
      GROUP BY s.id, s.name, s.address
      ORDER BY s.name;
    `;

    const result = await pool.query(query);
    res.json(result.rows);
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};