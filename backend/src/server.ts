import express, { Request, Response } from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import multer from "multer";
import path from "path";
import db from "./db";

const app = express();
const PORT = 3000;
const JWT_SECRET = "your_secret_key";

app.use(cors());
app.use(express.json());

// Serve uploaded images as static files at /uploads/filename
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// Multer config — saves uploaded files to the uploads/ folder
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, path.join(__dirname, "../uploads")),
  filename: (_req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});
const upload = multer({ storage });

// ─── AUTH ────────────────────────────────────────────────────

app.post("/auth/register", async (req: Request, res: Response) => {
  const { username, password } = req.body;
  if (!username || !password)
    return res.status(400).json({ message: "Username and password required" });
  try {
    const hashed = await bcrypt.hash(password, 10);
    await db.execute("INSERT INTO users (username, password) VALUES (?, ?)", [username, hashed]);
    res.status(201).json({ message: "User registered successfully" });
  } catch (err: any) {
    console.error("Register error:", err.message);
    if (err.code === "ER_DUP_ENTRY")
      return res.status(409).json({ message: "Username already exists" });
    res.status(500).json({ message: "Server error" });
  }
});

app.post("/auth/login", async (req: Request, res: Response) => {
  const { username, password } = req.body;
  if (!username || !password)
    return res.status(400).json({ message: "Username and password required" });
  try {
    const [rows]: any = await db.execute("SELECT * FROM users WHERE username = ?", [username]);
    if (rows.length === 0)
      return res.status(401).json({ message: "Invalid credentials" });
    const match = await bcrypt.compare(password, rows[0].password);
    if (!match)
      return res.status(401).json({ message: "Invalid credentials" });
    const token = jwt.sign({ id: rows[0].id, username: rows[0].username }, JWT_SECRET, { expiresIn: "1d" });
    res.json({ token });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// ─── PRODUCTS ────────────────────────────────────────────────

app.get("/products", async (_req: Request, res: Response) => {
  const [rows] = await db.execute("SELECT * FROM products");
  res.json(rows);
});

// upload.single("image") means we expect one file in a field called "image"
app.post("/products", upload.single("image"), async (req: Request, res: Response) => {
  const { name, price, inStock } = req.body;
  const image = req.file ? `/uploads/${req.file.filename}` : null;
  const [result]: any = await db.execute(
    "INSERT INTO products (name, price, inStock, image) VALUES (?, ?, ?, ?)",
    [name, price, inStock === "true" || inStock === true, image]
  );
  const [rows]: any = await db.execute("SELECT * FROM products WHERE id = ?", [result.insertId]);
  res.status(201).json(rows[0]);
});

app.put("/products/:id", upload.single("image"), async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const { name, price, inStock } = req.body;

  // Only update image if a new one was uploaded
  if (req.file) {
    const image = `/uploads/${req.file.filename}`;
    await db.execute(
      "UPDATE products SET name=?, price=?, inStock=?, image=? WHERE id=?",
      [name, price, inStock === "true" || inStock === true, image, id]
    );
  } else {
    await db.execute(
      "UPDATE products SET name=?, price=?, inStock=? WHERE id=?",
      [name, price, inStock === "true" || inStock === true, id]
    );
  }

  const [rows]: any = await db.execute("SELECT * FROM products WHERE id = ?", [id]);
  if (rows.length === 0) return res.status(404).json({ message: "Product not found" });
  res.json(rows[0]);
});

app.delete("/products/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  await db.execute("DELETE FROM products WHERE id = ?", [id]);
  res.sendStatus(204);
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
