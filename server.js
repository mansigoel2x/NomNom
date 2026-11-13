
const { spawn } = require("child_process");
const path = require("path");
require("dotenv").config();
const bcrypt = require("bcryptjs");
const express = require("express");
const mysql = require("mysql2/promise");
const cors = require("cors");
const jwt = require("jsonwebtoken");

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;

// MySQL connection pool
const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10
});

// AUTHENTICATION MIDDLEWARE
function authenticateToken(req, res, next) {

    // Get the Authorization header
    const authHeader = req.headers["authorization"];

    // Check whether token is provided
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
        return res.status(401).json({
            success: false,
            message: "Access denied. Please login first."
        });
    }

    // Verify the JWT token
    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {

        if (err) {
            return res.status(403).json({
                success: false,
                message: "Invalid or expired token"
            });
        }

        // Store verified user information in request
        req.user = user;

        // Continue to the requested API
        next();
    });
}

 // PROTECTED CUSTOMER PROFILE API

// PROTECTED CUSTOMER PROFILE API
app.get("/profile", authenticateToken, async (req, res) => {
    try {
        const [users] = await db.execute(
            `SELECT user_id, full_name, email, phone, role
             FROM users
             WHERE user_id = ?`,
            [req.user.user_id]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Profile fetched successfully",
            user: users[0]
        });

    } catch (error) {
        console.error("Profile error:", error);

        res.status(500).json({
            success: false,
            message: "Could not fetch profile"
        });
    }
});



// Test route
app.get("/", (req, res) => {
    res.send("Nom Nom Backend is running!");
});

// GET FOODS
app.get("/foods", async (req, res) => {

    try {

        const sql = `
            SELECT
                foods.food_id,
                foods.name,
                foods.cuisine,
                foods.price,
                foods.diet,
                foods.rating,
                foods.image,
                restaurants.name AS restaurant,
                restaurants.location,
                restaurants.delivery_time,
                restaurants.delivery_charge
            FROM foods
            JOIN restaurants
            ON foods.restaurant_id =
               restaurants.restaurant_id
        `;

        const [results] = await db.execute(sql);

        res.json(results);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: "Could not fetch foods"
        });

    }

});


// GET PERSONALIZED RECOMMENDATIONS
app.get("/recommendations", async (req, res) => {
    try {

        // 1. Get user preferences from the URL
        const preferences = {
            mode: req.query.mode || "value",
            budget: Number(req.query.budget) || 0,
            minRating: Number(req.query.minRating) || 0,
            cuisine: req.query.cuisine || "All",
            diet: req.query.diet || "All",
            maxDeliveryTime: Number(req.query.maxDeliveryTime) || 0
        };

        // Validate recommendation mode
        if (!["value", "rating", "budget"].includes(preferences.mode)) {
            return res.status(400).json({
                error: "Invalid recommendation mode"
            });
        }

        // 2. Fetch actual food records from MySQL
        const sql = `
            SELECT
                foods.food_id,
                foods.name,
                foods.cuisine,
                foods.price,
                foods.diet,
                foods.rating,
                foods.image,
                restaurants.name AS restaurant,
                restaurants.location,
                restaurants.delivery_time,
                restaurants.delivery_charge
            FROM foods
            JOIN restaurants
            ON foods.restaurant_id = restaurants.restaurant_id
        `;

        const [foods] = await db.execute(sql);

        // 3. Start the C++ recommendation engine
        const enginePath = path.join(
            __dirname,
            "dsa-engine",
            "recommendation.exe"
        );

        const cpp = spawn(enginePath, [], {
            cwd: __dirname
        });

        let output = "";
        let errorOutput = "";

        cpp.stdout.on("data", data => {
            output += data.toString();
        });

        cpp.stderr.on("data", data => {
            errorOutput += data.toString();
        });

        cpp.on("error", error => {
            console.error("C++ engine error:", error);

            if (!res.headersSent) {
                res.status(500).json({
                    error: "Could not start C++ recommendation engine"
                });
            }
        });

        cpp.on("close", code => {

            if (res.headersSent) return;

            if (code !== 0) {
                console.error(errorOutput);

                return res.status(500).json({
                    error: "C++ recommendation engine failed"
                });
            }

            try {
                const recommendations = JSON.parse(output);

                res.json({
                    success: true,
                    mode: preferences.mode,
                    count: recommendations.length,
                    recommendations
                });

            } catch (error) {
                console.error("Invalid C++ output:", error);

                res.status(500).json({
                    error: "Could not read C++ recommendation results"
                });
            }
        });

        // 4. Send MySQL records and user preferences to C++
        cpp.stdin.write(JSON.stringify({
            foods,
            preferences
        }));

        cpp.stdin.end();

    } catch (error) {
        console.error("Recommendation API error:", error);

        res.status(500).json({
            error: "Could not generate recommendations"
        });
    }
});

// POST ORDERS
app.post("/orders", authenticateToken, async (req, res) => {

    try {

        const {
            customer_name,
            customer_phone,
            delivery_address,
            food_id,
            quantity
        } = req.body;

        // Validate customer information
        if (
            !customer_name?.trim() ||
            !customer_phone?.trim() ||
            !delivery_address?.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Customer details are required"
            });
        }

        if (!/^[0-9]{10,15}$/.test(customer_phone.trim())) {
            return res.status(400).json({
                success: false,
                message: "Invalid phone number"
            });
        }

        const id = Number(food_id);
        const qty = Number(quantity);

        if (
            !Number.isInteger(id) ||
            id <= 0 ||
            !Number.isInteger(qty) ||
            qty < 1 ||
            qty > 20
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid food ID or quantity"
            });

        }

        // Get actual food and restaurant prices
        const [foods] = await db.execute(
            `SELECT
                foods.food_id,
                foods.name,
                foods.price,
                restaurants.name AS restaurant,
                restaurants.delivery_time,
                restaurants.delivery_charge
             FROM foods
             JOIN restaurants
             ON foods.restaurant_id =
                restaurants.restaurant_id
             WHERE foods.food_id = ?`,
            [id]
        );

        if (foods.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Food item not found"
            });
        }

        const food = foods[0];

        // Calculate total on the server
        const foodPrice = Number(food.price);
        const deliveryCharge =
            Number(food.delivery_charge);

        const total =
            foodPrice * qty + deliveryCharge;

        const deliveryTime =
            food.delivery_time + " min";

        // Save order in database
        const sql = `
    INSERT INTO orders (
        user_id,
        customer_name,
        customer_phone,
        delivery_address,
        food_id,
        food_name,
        restaurant,
        quantity,
        food_price,
        delivery_charge,
        total,
        delivery_time
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`;

const orderValues = [
    req.user.user_id,
    customer_name.trim(),
    customer_phone.trim(),
    delivery_address.trim(),
    food.food_id,
    food.name,
    food.restaurant,
    qty,
    foodPrice,
    deliveryCharge,
    total,
    deliveryTime
];

console.log("Order values count:", orderValues.length);

const [result] = await db.execute(sql, orderValues);

        // Return confirmed order
        res.status(201).json({

            success: true,

            message: "Order placed successfully",

            order: {
                order_id: result.insertId,
                food_name: food.name,
                restaurant: food.restaurant,
                quantity: qty,
                total: total,
                delivery_time: deliveryTime,
                order_status: "Placed"
            }

        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Could not place order"
        });

    }

});

// GET MY ORDERS
app.get("/my-orders", authenticateToken, async (req, res) => {
    try {
        const [orders] = await db.execute(
            `SELECT
                order_id,
                food_id,
                food_name,
                restaurant,
                quantity,
                food_price,
                delivery_charge,
                total,
                delivery_time,
                order_status,
                created_at
             FROM orders
             WHERE user_id = ?
             ORDER BY created_at DESC`,
            [req.user.user_id]
        );

        res.json({
            success: true,
            count: orders.length,
            orders: orders
        });

    } catch (error) {
        console.error("Order history error:", error);

        res.status(500).json({
            success: false,
            message: "Could not fetch order history"
        });
    }
});

// CANCEL ORDER API
app.patch("/orders/:id/cancel", authenticateToken, async (req, res) => {
    try {
        const orderId = req.params.id;

        // Find the order belonging to the logged-in customer
        const [orders] = await db.execute(
            `SELECT order_id, order_status
             FROM orders
             WHERE order_id = ? AND user_id = ?`,
            [orderId, req.user.user_id]
        );

        if (orders.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Order not found."
            });
        }

        // Only orders with Placed status can be cancelled
        if (orders[0].order_status !== "Placed") {
            return res.status(400).json({
                success: false,
                message: "This order can no longer be cancelled."
            });
        }

        await db.execute(
            `UPDATE orders
             SET order_status = 'Cancelled'
             WHERE order_id = ? AND user_id = ?`,
            [orderId, req.user.user_id]
        );

        res.json({
            success: true,
            message: "Order cancelled successfully!"
        });

    } catch (error) {
        console.error("Cancel Order Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to cancel order."
        });
    }
});

 // CUSTOMER REGISTRATION API
app.post("/register", async (req, res) => {
    try {
        const { full_name, email, phone, password } = req.body;

        if (!full_name?.trim() || !email?.trim() ||
            !phone?.trim() || !password) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        const cleanName = full_name.trim();
        const cleanEmail = email.trim().toLowerCase();
        const cleanPhone = phone.trim();

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
            return res.status(400).json({
                message: "Invalid email address"
            });
        }

        if (!/^[0-9]{10,15}$/.test(cleanPhone)) {
            return res.status(400).json({
                message: "Invalid phone number"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must contain at least 8 characters"
            });
        }

        const [existingUsers] = await db.execute(
            "SELECT user_id FROM users WHERE email = ? OR phone = ?",
            [cleanEmail, cleanPhone]
        );

        if (existingUsers.length > 0) {
            return res.status(409).json({
                message: "Email or phone already registered"
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const [result] = await db.execute(
            `INSERT INTO users
            (full_name, email, phone, password_hash, role)
            VALUES (?, ?, ?, ?, 'customer')`,
            [cleanName, cleanEmail, cleanPhone, passwordHash]
        );

        res.status(201).json({
            success: true,
            message: "Customer registered successfully",
            user_id: result.insertId
        });

    } catch (error) {
        console.error("Registration error:", error);

        res.status(500).json({
            success: false,
            message: "Registration failed"
        });
    }
});


// CUSTOMER LOGIN API
app.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check whether email and password are provided
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        // Clean the email
        const cleanEmail = email.trim().toLowerCase();

        // Find customer in database
        const [users] = await db.execute(
            "SELECT * FROM users WHERE email = ?",
            [cleanEmail]
        );

        // Check whether user exists
        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const user = users[0];

        // Verify password using bcrypt
        const isPasswordCorrect = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // Generate JWT authentication token
        const token = jwt.sign(
            {
                user_id: user.user_id,
                email: user.email,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        // Send successful login response
        res.status(200).json({
            success: true,
            message: "Login successful",
            token: token,
            user: {
                user_id: user.user_id,
                full_name: user.full_name,
                email: user.email,
                phone: user.phone,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Login error:", error);

        res.status(500).json({
            success: false,
            message: "Server error during login"
        });
    }
});

// Start server
async function startServer() {

    try {

        await db.query("SELECT 1");

        console.log("MySQL connected successfully!");

        app.listen(PORT, () => {
            console.log(
                `Nom Nom server running at http://localhost:${PORT}`
            );
        });

    } catch (error) {

        console.error("MySQL connection failed:", error.message);

    }

}

startServer();
