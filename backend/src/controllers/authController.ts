import { Request, Response } from "express";
import pool from "../config/db";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { validateName, validateAddress, validatePassword, validateEmail } from "../utils/validators";

export const signup = async (req: Request, res: Response) => {
  try {
    const { name, email, password, address } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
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

    console.log("Valid Credentials");

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    const query = `
      INSERT INTO users (name, email, password, address, role)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id, name, email, role;
    `;
    const values = [name, email, hashedPassword, address, "USER"];

    const result = await pool.query(query, values);

    console.log("typeof result.rows: ", typeof result.rows);
    console.log("result.rows: ",result.rows);

    const user = result.rows[0];
    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET as string,
      { expiresIn: "2h" }
    );

    res.status(201).json({ message: "User registered", user, token });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};


export const login = async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;
  
      if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required" });
      }
  
      // Find user
      const userResult = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
      if (userResult.rows.length === 0) {
        return res.status(401).json({ message: "Invalid email or password" });
      }
  
      const user = userResult.rows[0];
  
      // Compare password
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ message: "Invalid email or password" });
      }
  
      // Generate JWT
      const token = jwt.sign(
        { id: user.id, role: user.role },
        process.env.JWT_SECRET as string,
        { expiresIn: "1h" }
      );
  
      res.json({ message: "Login successful", token, role: user.role });
    } catch (err: any) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  };


  export const logout = async (req: Request, res: Response) => {
    try {
      // In real-world we would use token blacklist / short expiry tokens + refresh
      res.json({ message: "Logout successful. Please discard token on client-side." });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  };
  