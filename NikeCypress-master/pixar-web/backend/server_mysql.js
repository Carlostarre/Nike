const express = require("express")
const cors = require("cors")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const mysql = require("mysql2/promise")
const multer = require("multer")
const path = require("path")
const fs = require("fs")

const app = express()
const PORT = process.env.PORT || 3000
const JWT_SECRET = process.env.JWT_SECRET || "your_jwt_secret"

// Middleware
app.use(cors())
app.use(express.json())
app.use("/backend/uploads", express.static(path.join(__dirname, "uploads")))

// Ensure uploads directory exists
if (!fs.existsSync(path.join(__dirname, "uploads"))) {
  fs.mkdirSync(path.join(__dirname, "uploads"), { recursive: true })
}

// MySQL Connection Pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "nike_store",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
})

// File Upload Configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "uploads"))
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname))
  },
})

const upload = multer({ storage })

// Database initialization
async function initializeDatabase() {
  try {
    const connection = await pool.getConnection()

    // Create users table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        isAdmin BOOLEAN DEFAULT false,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `)

    // Create products table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS products (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        price DECIMAL(10, 2) NOT NULL,
        image VARCHAR(255),
        category VARCHAR(100),
        stock INT DEFAULT 0,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `)

    // Create cart_items table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS cart_items (
        id INT AUTO_INCREMENT PRIMARY KEY,
        userId INT NOT NULL,
        productId INT NOT NULL,
        name VARCHAR(255) NOT NULL,
        price DECIMAL(10, 2) NOT NULL,
        image VARCHAR(255),
        quantity INT NOT NULL DEFAULT 1,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (productId) REFERENCES products(id) ON DELETE CASCADE
      )
    `)

    // Create orders table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS orders (
        id INT AUTO_INCREMENT PRIMARY KEY,
        userId INT NOT NULL,
        customerName VARCHAR(255) NOT NULL,
        total DECIMAL(10, 2) NOT NULL,
        status VARCHAR(50) DEFAULT 'Pending',
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
      )
    `)

    // Create order_items table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS order_items (
        id INT AUTO_INCREMENT PRIMARY KEY,
        orderId INT NOT NULL,
        productId INT NOT NULL,
        name VARCHAR(255) NOT NULL,
        price DECIMAL(10, 2) NOT NULL,
        quantity INT NOT NULL,
        FOREIGN KEY (orderId) REFERENCES orders(id) ON DELETE CASCADE,
        FOREIGN KEY (productId) REFERENCES products(id) ON DELETE CASCADE
      )
    `)

    // Create shipping_addresses table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS shipping_addresses (
        id INT AUTO_INCREMENT PRIMARY KEY,
        orderId INT NOT NULL,
        street VARCHAR(255) NOT NULL,
        city VARCHAR(100) NOT NULL,
        state VARCHAR(100) NOT NULL,
        zipCode VARCHAR(20) NOT NULL,
        country VARCHAR(100) NOT NULL,
        FOREIGN KEY (orderId) REFERENCES orders(id) ON DELETE CASCADE
      )
    `)

    connection.release()
    console.log("Database initialized successfully")
  } catch (error) {
    console.error("Error initializing database:", error)
  }
}

// Authentication Middleware
const authenticate = async (req, res, next) => {
  try {
    const token = req.header("Authorization")?.replace("Bearer ", "")

    if (!token) {
      return res.status(401).json({ message: "Authentication required" })
    }

    const decoded = jwt.verify(token, JWT_SECRET)

    const [rows] = await pool.execute("SELECT id, name, email, isAdmin FROM users WHERE id = ?", [decoded.userId])

    if (rows.length === 0) {
      return res.status(401).json({ message: "User not found" })
    }

    req.user = rows[0]
    req.userId = rows[0].id
    next()
  } catch (error) {
    res.status(401).json({ message: "Invalid token" })
  }
}

// Admin Middleware
const isAdmin = (req, res, next) => {
  if (!req.user.isAdmin) {
    return res.status(403).json({ message: "Access denied" })
  }
  next()
}

// Auth Routes
app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password } = req.body

    // Check if user already exists
    const [existingUsers] = await pool.execute("SELECT id FROM users WHERE email = ?", [email])

    if (existingUsers.length > 0) {
      return res.status(400).json({ message: "User already exists" })
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10)

    // Create new user
    const [result] = await pool.execute("INSERT INTO users (name, email, password) VALUES (?, ?, ?)", [
      name,
      email,
      hashedPassword,
    ])

    res.status(201).json({ message: "User registered successfully" })
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message })
  }
})

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body

    // Find user
    const [users] = await pool.execute("SELECT id, name, email, password, isAdmin FROM users WHERE email = ?", [email])

    if (users.length === 0) {
      return res.status(400).json({ message: "Invalid credentials" })
    }

    const user = users[0]

    // Check password
    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" })
    }

    // Generate JWT
    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "7d" })

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        isAdmin: user.isAdmin === 1,
      },
    })
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message })
  }
})

// Product Routes
app.get("/api/products", async (req, res) => {
  try {
    const [products] = await pool.execute("SELECT * FROM products ORDER BY createdAt DESC")
    res.json(products)
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message })
  }
})

app.get("/api/products/:id", async (req, res) => {
  try {
    const [products] = await pool.execute("SELECT * FROM products WHERE id = ?", [req.params.id])

    if (products.length === 0) {
      return res.status(404).json({ message: "Product not found" })
    }

    res.json(products[0])
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message })
  }
})

app.post("/api/products", authenticate, isAdmin, upload.single("image"), async (req, res) => {
  try {
    const { name, description, price, category, stock } = req.body
    const image = req.file ? `/backend/uploads/${req.file.filename}` : null

    const [result] = await pool.execute(
      "INSERT INTO products (name, description, price, category, stock, image) VALUES (?, ?, ?, ?, ?, ?)",
      [name, description, price, category, stock, image],
    )

    const [newProduct] = await pool.execute("SELECT * FROM products WHERE id = ?", [result.insertId])

    res.status(201).json(newProduct[0])
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message })
  }
})

app.put("/api/products/:id", authenticate, isAdmin, upload.single("image"), async (req, res) => {
  try {
    const { name, description, price, category, stock } = req.body
    const productId = req.params.id

    // Check if product exists
    const [products] = await pool.execute("SELECT * FROM products WHERE id = ?", [productId])

    if (products.length === 0) {
      return res.status(404).json({ message: "Product not found" })
    }

    let image = products[0].image
    if (req.file) {
      image = `/backend/uploads/${req.file.filename}`
    }

    await pool.execute(
      "UPDATE products SET name = ?, description = ?, price = ?, category = ?, stock = ?, image = ? WHERE id = ?",
      [name, description, price, category, stock, image, productId],
    )

    const [updatedProduct] = await pool.execute("SELECT * FROM products WHERE id = ?", [productId])

    res.json(updatedProduct[0])
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message })
  }
})

app.delete("/api/products/:id", authenticate, isAdmin, async (req, res) => {
  try {
    const productId = req.params.id

    // Check if product exists
    const [products] = await pool.execute("SELECT * FROM products WHERE id = ?", [productId])

    if (products.length === 0) {
      return res.status(404).json({ message: "Product not found" })
    }

    await pool.execute("DELETE FROM products WHERE id = ?", [productId])

    res.json({ message: "Product deleted successfully" })
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message })
  }
})

// Cart Routes
app.get("/api/cart", authenticate, async (req, res) => {
  try {
    const [cartItems] = await pool.execute("SELECT * FROM cart_items WHERE userId = ?", [req.userId])

    res.json(cartItems)
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message })
  }
})

app.post("/api/cart/sync", authenticate, async (req, res) => {
  try {
    const { items } = req.body
    const userId = req.userId

    // Begin transaction
    const connection = await pool.getConnection()
    await connection.beginTransaction()

    try {
      // Clear current cart items
      await connection.execute("DELETE FROM cart_items WHERE userId = ?", [userId])

      // Insert new cart items
      if (items && items.length > 0) {
        const insertPromises = items.map((item) => {
          return connection.execute(
            "INSERT INTO cart_items (userId, productId, name, price, image, quantity) VALUES (?, ?, ?, ?, ?, ?)",
            [userId, item.productId, item.name, item.price, item.image, item.quantity],
          )
        })

        await Promise.all(insertPromises)
      }

      await connection.commit()

      const [updatedCart] = await connection.execute("SELECT * FROM cart_items WHERE userId = ?", [userId])

      connection.release()
      res.json(updatedCart)
    } catch (error) {
      await connection.rollback()
      connection.release()
      throw error
    }
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message })
  }
})

app.delete("/api/cart", authenticate, async (req, res) => {
  try {
    await pool.execute("DELETE FROM cart_items WHERE userId = ?", [req.userId])

    res.json({ message: "Cart cleared successfully" })
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message })
  }
})

// Order Routes
app.get("/api/orders", authenticate, isAdmin, async (req, res) => {
  try {
    const [orders] = await pool.execute("SELECT * FROM orders ORDER BY createdAt DESC")

    // Get order items for each order
    const ordersWithItems = await Promise.all(
      orders.map(async (order) => {
        const [items] = await pool.execute("SELECT * FROM order_items WHERE orderId = ?", [order.id])

        const [address] = await pool.execute("SELECT * FROM shipping_addresses WHERE orderId = ?", [order.id])

        return {
          ...order,
          items,
          shippingAddress: address[0] || null,
        }
      }),
    )

    res.json(ordersWithItems)
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message })
  }
})

app.get("/api/orders/user", authenticate, async (req, res) => {
  try {
    const [orders] = await pool.execute("SELECT * FROM orders WHERE userId = ? ORDER BY createdAt DESC", [req.userId])

    // Get order items for each order
    const ordersWithItems = await Promise.all(
      orders.map(async (order) => {
        const [items] = await pool.execute("SELECT * FROM order_items WHERE orderId = ?", [order.id])

        const [address] = await pool.execute("SELECT * FROM shipping_addresses WHERE orderId = ?", [order.id])

        return {
          ...order,
          items,
          shippingAddress: address[0] || null,
        }
      }),
    )

    res.json(ordersWithItems)
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message })
  }
})

app.get("/api/orders/:id", authenticate, async (req, res) => {
  try {
    const [orders] = await pool.execute("SELECT * FROM orders WHERE id = ?", [req.params.id])

    if (orders.length === 0) {
      return res.status(404).json({ message: "Order not found" })
    }

    const order = orders[0]

    // Check if user is admin or the order belongs to the user
    if (!req.user.isAdmin && order.userId !== req.userId) {
      return res.status(403).json({ message: "Access denied" })
    }

    // Get order items
    const [items] = await pool.execute("SELECT * FROM order_items WHERE orderId = ?", [order.id])

    // Get shipping address
    const [addresses] = await pool.execute("SELECT * FROM shipping_addresses WHERE orderId = ?", [order.id])

    res.json({
      ...order,
      items,
      shippingAddress: addresses[0] || null,
    })
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message })
  }
})

app.post("/api/orders", authenticate, async (req, res) => {
  try {
    const { items, total, shippingAddress } = req.body

    // Begin transaction
    const connection = await pool.getConnection()
    await connection.beginTransaction()

    try {
      // Create order
      const [orderResult] = await connection.execute(
        "INSERT INTO orders (userId, customerName, total, status) VALUES (?, ?, ?, ?)",
        [req.userId, req.user.name, total, "Pending"],
      )

      const orderId = orderResult.insertId

      // Add order items
      const itemPromises = items.map((item) => {
        return connection.execute(
          "INSERT INTO order_items (orderId, productId, name, price, quantity) VALUES (?, ?, ?, ?, ?)",
          [orderId, item.productId, item.name, item.price, item.quantity],
        )
      })

      await Promise.all(itemPromises)

      // Add shipping address
      await connection.execute(
        "INSERT INTO shipping_addresses (orderId, street, city, state, zipCode, country) VALUES (?, ?, ?, ?, ?, ?)",
        [
          orderId,
          shippingAddress.street,
          shippingAddress.city,
          shippingAddress.state,
          shippingAddress.zipCode,
          shippingAddress.country,
        ],
      )

      // Clear user's cart
      await connection.execute("DELETE FROM cart_items WHERE userId = ?", [req.userId])

      await connection.commit()

      // Get complete order
      const [orders] = await connection.execute("SELECT * FROM orders WHERE id = ?", [orderId])

      const [orderItems] = await connection.execute("SELECT * FROM order_items WHERE orderId = ?", [orderId])

      const [addresses] = await connection.execute("SELECT * FROM shipping_addresses WHERE orderId = ?", [orderId])

      connection.release()

      res.status(201).json({
        ...orders[0],
        items: orderItems,
        shippingAddress: addresses[0],
      })
    } catch (error) {
      await connection.rollback()
      connection.release()
      throw error
    }
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message })
  }
})

// Initialize database and start server
initializeDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`)
    })
  })
  .catch((err) => {
    console.error("Failed to initialize database:", err)
    process.exit(1)
  })