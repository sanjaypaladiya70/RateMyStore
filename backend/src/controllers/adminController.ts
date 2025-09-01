import { Request, Response } from "express";
import pool from "../config/db";
import bcrypt from "bcrypt";
import { validateName, validateAddress, validatePassword, validateEmail } from "../utils/validators";

// ✅ Add new user (Admin can add Admin/User/Owner)
export const addUser = async (req: Request, res: Response) => {
  try {
    const { name, email, password, address, role } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: "Missing fields" });
    }

    // ✅ Validations
    if (!validateName(name)) {
      return res.status(400).json({ message: "Name must be between 10 and 60 characters" });
    }
    if (!validateAddress(address)) {
      return res.status(400).json({ message: "Address must be less than 400 characters" });
    }
    if (!validatePassword(password)) {
      return res.status(400).json({ message: "Password must be 8-16 chars, include 1 uppercase & 1 special char" });
    }
    if (!validateEmail(email)) {
      return res.status(400).json({ message: "Invalid email format" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const query = `
      INSERT INTO users (name, email, password, address, role)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id, name, email, role;
    `;
    const values = [name, email, hashedPassword, address, role];

    const result = await pool.query(query, values);
    res.status(201).json({ message: "User created", user: result.rows[0] });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Add new store
export const addStore = async (req: Request, res: Response) => {
  try {
    const { name, email, address, owner_id } = req.body;

    if (!name || !email || !address || !owner_id) {
      return res.status(400).json({ message: "Missing fields" });
    }

    // Check if owner exists
    const ownerCheck = await pool.query("SELECT id FROM users WHERE id = $1 AND role = 'OWNER'", [owner_id]);
    if (ownerCheck.rows.length === 0) {
      return res.status(400).json({ message: "Invalid owner ID or owner does not exist" });
    }

    // Check if owner already has a store
    const existingStore = await pool.query("SELECT id FROM stores WHERE owner_id = $1", [owner_id]);
    if (existingStore.rows.length > 0) {
      return res.status(400).json({ message: "This owner already has a store. Each owner can only have one store." });
    }

    // Check if store name already exists
    const nameCheck = await pool.query("SELECT id FROM stores WHERE name = $1", [name]);
    if (nameCheck.rows.length > 0) {
      return res.status(400).json({ message: "A store with this name already exists" });
    }

    // Check if store email already exists
    const emailCheck = await pool.query("SELECT id FROM stores WHERE email = $1", [email]);
    if (emailCheck.rows.length > 0) {
      return res.status(400).json({ message: "A store with this email already exists" });
    }

    const query = `
      INSERT INTO stores (name, email, address, owner_id)
      VALUES ($1, $2, $3, $4)
      RETURNING *;
    `;
    const result = await pool.query(query, [name, email, address, owner_id]);

    res.status(201).json({ message: "Store created successfully", store: result.rows[0] });
  } catch (err: any) {
    console.error("Store creation error:", err);
    
    // Handle specific database errors
    if (err.code === '23505') { // Unique constraint violation
      if (err.constraint?.includes('email')) {
        return res.status(400).json({ message: "A store with this email already exists" });
      }
      if (err.constraint?.includes('name')) {
        return res.status(400).json({ message: "A store with this name already exists" });
      }
      return res.status(400).json({ message: "Store already exists with these details" });
    }
    
    if (err.code === '23503') { // Foreign key constraint violation
      return res.status(400).json({ message: "Invalid owner ID. Owner does not exist." });
    }
    
    res.status(500).json({ message: "Failed to create store. Please try again." });
  }
};

// ✅ Dashboard stats
export const getDashboard = async (req: Request, res: Response) => {
  try {
    const totalUsers = await pool.query("SELECT COUNT(*) FROM users");
    const totalStores = await pool.query("SELECT COUNT(*) FROM stores");
    const totalRatings = await pool.query("SELECT COUNT(*) FROM ratings");

    res.json({
      total_users: totalUsers.rows[0].count,
      total_stores: totalStores.rows[0].count,
      total_ratings: totalRatings.rows[0].count
    });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ List users with filter
export const getUsers = async (req: Request, res: Response) => {
  try {
    const { name, email, address, role } = req.query;

    let query = "SELECT id, name, email, address, role FROM users WHERE 1=1";
    const values: any[] = [];
    let count = 1;

    if (name) { query += ` AND name ILIKE $${count++}`; values.push(`%${name}%`); }
    if (email) { query += ` AND email ILIKE $${count++}`; values.push(`%${email}%`); }
    if (address) { query += ` AND address ILIKE $${count++}`; values.push(`%${address}%`); }
    if (role) { query += ` AND role = $${count++}`; values.push(role); }

    query += " ORDER BY name";

    const result = await pool.query(query, values);
    res.json(result.rows);
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ List stores with rating info
export const getStores = async (req: Request, res: Response) => {
  try {
    const { name, email, address } = req.query;

    let query = `
      SELECT s.id, s.name, s.email, s.address,
             COALESCE(AVG(r.rating),0)::numeric(2,1) AS avg_rating
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
      WHERE 1=1
    `;
    const values: any[] = [];
    let count = 1;

    if (name) { query += ` AND s.name ILIKE $${count++}`; values.push(`%${name}%`); }
    if (email) { query += ` AND s.email ILIKE $${count++}`; values.push(`%${email}%`); }
    if (address) { query += ` AND s.address ILIKE $${count++}`; values.push(`%${address}%`); }

    query += " GROUP BY s.id ORDER BY s.name";

    const result = await pool.query(query, values);
    res.json(result.rows);
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
