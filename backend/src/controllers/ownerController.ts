import { Request, Response } from "express";
import pool from "../config/db";
import bcrypt from "bcrypt";
import { validatePassword } from "../utils/validators";

// ✅ Get all ratings for owner's stores with user details
export const getStoreRatings = async (req: Request, res: Response) => {
  try {
    const ownerId = (req as any).user.id;

    // Get all stores owned by this owner with their ratings
    const query = `
      SELECT 
        s.id as store_id,
        s.name as store_name,
        s.address as store_address,
        u.id as user_id,
        u.name as user_name,
        u.email as user_email,
        r.rating,
        r.created_at as rating_date
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
      LEFT JOIN users u ON r.user_id = u.id
      WHERE s.owner_id = $1
      ORDER BY s.name, r.created_at DESC;
    `;

    const result = await pool.query(query, [ownerId]);
    
    // Group by store
    const storesWithRatings: any = {};
    result.rows.forEach(row => {
      if (!storesWithRatings[row.store_id]) {
        storesWithRatings[row.store_id] = {
          store_id: row.store_id,
          store_name: row.store_name,
          store_address: row.store_address,
          ratings: []
        };
      }
      
      if (row.user_id) { // Only add if there's a rating
        storesWithRatings[row.store_id].ratings.push({
          user_id: row.user_id,
          user_name: row.user_name,
          user_email: row.user_email,
          rating: row.rating,
          rating_date: row.rating_date
        });
      }
    });

    res.json(Object.values(storesWithRatings));
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Get all stores owned by this owner with ratings
export const getOwnerStores = async (req: Request, res: Response) => {
  try {
    const ownerId = (req as any).user.id;

    const query = `
      SELECT s.id, s.name, s.address,
        COALESCE(AVG(r.rating), 0)::numeric(2,1) AS avg_rating,
        COUNT(r.id) AS total_ratings
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
      WHERE s.owner_id = $1
      GROUP BY s.id, s.name, s.address
      ORDER BY s.name;
    `;

    const result = await pool.query(query, [ownerId]);
    res.json(result.rows);
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Get average rating of owner's store
export const getStoreAverage = async (req: Request, res: Response) => {
  try {
    const ownerId = (req as any).user.id;

    const query = `
      SELECT s.id, s.name,
        COALESCE(AVG(r.rating), 0)::numeric(2,1) AS avg_rating
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
      WHERE s.owner_id = $1
      GROUP BY s.id;
    `;

    const result = await pool.query(query, [ownerId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "No store found for this owner" });
    }

    res.json(result.rows[0]);
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Update owner password
export const updatePassword = async (req: Request, res: Response) => {
  try {
    const ownerId = (req as any).user.id;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: "Current password and new password are required" });
    }

    // Validate new password
    if (!validatePassword(newPassword)) {
      return res.status(400).json({ message: "Password must be 8-16 chars, include 1 uppercase & 1 special char" });
    }

    // Get current user
    const userResult = await pool.query("SELECT password FROM users WHERE id = $1", [ownerId]);
    if (userResult.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    const user = userResult.rows[0];

    // Verify current password
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Current password is incorrect" });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    await pool.query("UPDATE users SET password = $1 WHERE id = $2", [hashedPassword, ownerId]);

    res.json({ message: "Password updated successfully" });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
