const express = require("express");
const mysql = require("mysql2/promise");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = 3000;
const JWT_SECRET = "secretkey";

// Middleware
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads"))); // servir imágenes

// Crear carpeta uploads si no existe
if (!fs.existsSync(path.join(__dirname, "uploads"))) {
  fs.mkdirSync(path.join(__dirname, "uploads"));
}

// Multer setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + "-" + uniqueSuffix + ext);
  },
});
const upload = multer({ storage });

// MySQL Connection
const pool = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "nike_store",
});

// Authentication Middleware
const authenticate = async (req, res, next) => {
  try {
    const token = req.header("Authorization")?.replace("Bearer ", "");
    if (!token) return res.status(401).json({ message: "Authentication required" });

    const decoded = jwt.verify(token, JWT_SECRET);
    const [rows] = await pool.execute(
      "SELECT id, name, email, isAdmin FROM users WHERE id = ?",
      [decoded.userId]
    );
    if (rows.length === 0) return res.status(401).json({ message: "User not found" });

    req.user = { ...rows[0], isAdmin: rows[0].isAdmin === 1 || rows[0].isAdmin === true };
    req.userId = rows[0].id;
    next();
  } catch (error) {
    res.status(401).json({ message: "Invalid token" });
  }
};

// Admin Middleware
const isAdmin = (req, res, next) => {
  if (!req.user.isAdmin) return res.status(403).json({ message: "Access denied: not admin" });
  next();
};

// -------------------- Auth Routes --------------------
app.post("/api/auth/register", async (req, res) => {
  const { name, email, password } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);

  try {
    const [result] = await pool.execute(
      "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
      [name, email, hashedPassword]
    );
    res.status(201).json({ message: "User registered", userId: result.insertId });
  } catch (error) {
    res.status(400).json({ message: "Error registering user", error });
  }
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  const [rows] = await pool.execute("SELECT * FROM users WHERE email = ?", [email]);
  if (rows.length === 0) return res.status(401).json({ message: "Invalid email or password" });

  const user = rows[0];
  const validPassword = await bcrypt.compare(password, user.password);
  if (!validPassword) return res.status(401).json({ message: "Invalid email or password" });

  const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "1h" });
  res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, isAdmin: user.isAdmin === 1 },
  });
});

// -------------------- Product Routes --------------------
app.get("/api/products", async (req, res) => {
  const [rows] = await pool.execute("SELECT * FROM products");
  res.json(rows);
});

// Crear producto con imagen
app.post("/api/products", authenticate, isAdmin, upload.single("image"), async (req, res) => {
  const { name, description, price, stock } = req.body;
  const image = req.file ? `/uploads/${req.file.filename}` : null;

  try {
    const [result] = await pool.execute(
      "INSERT INTO products (name, description, price, stock, image) VALUES (?, ?, ?, ?, ?)",
      [name, description, price, stock, image]
    );
    res.status(201).json({ message: "Product created", productId: result.insertId });
  } catch (error) {
    res.status(400).json({ message: "Error creating product", error });
  }
});

// Actualizar producto (sin imagen)
app.put("/api/products/:id", authenticate, isAdmin, async (req, res) => {
  const { id } = req.params;
  const { name, description, price, stock } = req.body;

  try {
    await pool.execute(
      "UPDATE products SET name = ?, description = ?, price = ?, stock = ? WHERE id = ?",
      [name, description, price, stock, id]
    );
    res.json({ message: "Product updated" });
  } catch (error) {
    res.status(400).json({ message: "Error updating product", error });
  }
});

app.delete("/api/products/:id", authenticate, isAdmin, async (req, res) => {
  const { id } = req.params;
  try {
    await pool.execute("DELETE FROM products WHERE id = ?", [id]);
    res.json({ message: "Product deleted" });
  } catch (error) {
    res.status(400).json({ message: "Error deleting product", error });
  }
});

// -------------------- Cart Routes --------------------
app.get("/api/cart", authenticate, async (req, res) => {
  const [rows] = await pool.execute(
    "SELECT c.id, p.name, p.price, c.quantity, p.image FROM cart c JOIN products p ON c.productId = p.id WHERE c.userId = ?",
    [req.userId]
  );
  res.json(rows);
});

// Sincronizar carrito (POST para que funcione con Angular)
app.post("/api/cart/sync", authenticate, async (req, res) => {
  try {
    const { items } = req.body; // items desde Angular

    // Limpiar el carrito del usuario antes de sincronizar
    await pool.execute("DELETE FROM cart WHERE userId = ?", [req.userId]);

    // Insertar los items
    for (const item of items) {
      await pool.execute(
        "INSERT INTO cart (userId, productId, quantity) VALUES (?, ?, ?)",
        [req.userId, item.productId, item.quantity]
      );
    }

    // Devolver el carrito actualizado
    const [cartItems] = await pool.execute(
      "SELECT c.id, p.name, p.price, c.quantity, p.image FROM cart c JOIN products p ON c.productId = p.id WHERE c.userId = ?",
      [req.userId]
    );

    res.json(cartItems);
  } catch (error) {
    res.status(400).json({ message: "Error syncing cart", error });
  }
});

app.post("/api/cart", authenticate, async (req, res) => {
  const { productId, quantity } = req.body;
  try {
    const [result] = await pool.execute(
      "INSERT INTO cart (userId, productId, quantity) VALUES (?, ?, ?)",
      [req.userId, productId, quantity]
    );
    res.status(201).json({ message: "Item added to cart", cartId: result.insertId });
  } catch (error) {
    res.status(400).json({ message: "Error adding to cart", error });
  }
});

// -------------------- Orders Routes --------------------
app.post("/api/orders", authenticate, async (req, res) => {
  try {
    const [cartItems] = await pool.execute(
      "SELECT productId, quantity FROM cart WHERE userId = ?",
      [req.userId]
    );

    if (cartItems.length === 0) return res.status(400).json({ message: "Cart is empty" });

    const [orderResult] = await pool.execute(
      "INSERT INTO orders (userId, status) VALUES (?, ?)",
      [req.userId, "Pending"]
    );

    const orderId = orderResult.insertId;

    for (const item of cartItems) {
      await pool.execute(
        "INSERT INTO order_items (orderId, productId, quantity) VALUES (?, ?, ?)",
        [orderId, item.productId, item.quantity]
      );
    }

    await pool.execute("DELETE FROM cart WHERE userId = ?", [req.userId]);

    res.status(201).json({ message: "Order placed", orderId });
  } catch (error) {
    res.status(400).json({ message: "Error placing order", error });
  }
});

// Obtener pedidos de un usuario
app.get("/api/orders/user", authenticate, async (req, res) => {
  try {
    const [orders] = await pool.execute(
      "SELECT o.id AS orderId, o.status, o.createdAt, oi.productId, p.name, oi.quantity " +
      "FROM orders o " +
      "JOIN order_items oi ON o.id = oi.orderId " +
      "JOIN products p ON oi.productId = p.id " +
      "WHERE o.userId = ?",
      [req.userId]
    );
    res.json(orders);
  } catch (error) {
    res.status(400).json({ message: "Error loading user orders", error });
  }
});

// Obtener todas las órdenes (admin)
app.get("/api/orders", authenticate, isAdmin, async (req, res) => {
  const [rows] = await pool.execute("SELECT * FROM orders");
  res.json(rows);
});

app.patch("/api/orders/:id", authenticate, isAdmin, async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  try {
    await pool.execute("UPDATE orders SET status = ? WHERE id = ?", [status, id]);
    res.json({ message: "Order status updated" });
  } catch (error) {
    res.status(400).json({ message: "Error updating order status", error });
  }
});

// -------------------- Start server --------------------
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
