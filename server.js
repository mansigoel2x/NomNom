
const express = require("express");
const mysql = require("mysql2/promise");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { spawn } = require("child_process");
const path = require("path");
const fs = require("fs");

require("dotenv").config();

const { applyCoupon } = require("./coupons");
const customizationOptions = require("./customization");
const todaysSpecial = require("./special");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// =====================================
// DATABASE CONNECTION
// =====================================

const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10
});

// =====================================
// AUTHENTICATION MIDDLEWARE
// =====================================

function authenticateToken(req, res, next) {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
        return res.status(401).json({
            success: false,
            message: "Please login first."
        });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({
                success: false,
                message: "Invalid or expired token."
            });
        }

        req.user = user;
        next();
    });
}

// =====================================
// HOME / TEST ROUTE
// =====================================

app.get("/", (req, res) => {
    res.send("Nom Nom Backend is running!");
});

// =====================================
// REGISTER CUSTOMER
// =====================================


/* =====================================
   REGISTER CUSTOMER
===================================== */

app.post("/register", async (req, res) => {

    try {

        const { full_name, email, phone, password } = req.body;

        if (
            !full_name?.trim() ||
            !email?.trim() ||
            !phone?.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "All fields are required."
            });
        }

        const cleanName = full_name.trim();
        const cleanEmail = email.trim().toLowerCase();
        const cleanPhone = phone.trim();

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
            return res.status(400).json({
                success: false,
                message: "Invalid email address."
            });
        }

        if (!/^[0-9]{10,15}$/.test(cleanPhone)) {
            return res.status(400).json({
                success: false,
                message: "Invalid phone number."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters."
            });
        }

        const [existingUsers] = await db.execute(
            "SELECT user_id FROM users WHERE email = ? OR phone = ?",
            [cleanEmail, cleanPhone]
        );

        if (existingUsers.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Email or phone already registered."
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const [result] = await db.execute(
            `INSERT INTO users
            (full_name, email, phone, password_hash, role)
            VALUES (?, ?, ?, ?, 'customer')`,
            [cleanName, cleanEmail, cleanPhone, passwordHash]
        );

        const user = {
            user_id: result.insertId,
            full_name: cleanName,
            email: cleanEmail,
            phone: cleanPhone,
            role: "customer"
        };

        const token = jwt.sign(
            {
                user_id: user.user_id,
                email: user.email,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.status(201).json({
            success: true,
            message: "Registration successful!",
            token,
            user
        });

    } catch (error) {

        console.error("Registration error:", error);

        res.status(500).json({
            success: false,
            message: "Registration failed."
        });
    }
});


// =====================================
// CUSTOMER LOGIN
// =====================================

app.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        const cleanEmail = email.trim().toLowerCase();

        const [users] = await db.execute(
            "SELECT * FROM users WHERE email = ?",
            [cleanEmail]
        );

        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const user = users[0];

        const isPasswordCorrect = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const token = jwt.sign(
            {
                user_id: user.user_id,
                email: user.email,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.json({
            success: true,
            message: "Login successful.",
            token,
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
            message: "Server error during login."
        });
    }
});

// =====================================
// CUSTOMER PROFILE
// =====================================

app.get("/profile", authenticateToken, async (req, res) => {
    try {
        const [users] = await db.execute(
            `SELECT user_id, full_name, email, phone, role
             FROM users WHERE user_id = ?`,
            [req.user.user_id]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        res.json({
            success: true,
            user: users[0]
        });

    } catch (error) {
        console.error("Profile error:", error);

        res.status(500).json({
            success: false,
            message: "Could not fetch profile."
        });
    }
});

// =====================================
// GET ALL FOODS
// =====================================

app.get("/foods", async (req, res) => {
    try {
        const sql = `
            SELECT
                foods.available,
                foods.food_id,
                foods.name,
                foods.cuisine,
                foods.price,
                foods.diet,
                foods.category,
                foods.tags,
                foods.spice_level,
                foods.meal_type,
                foods.is_healthy,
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

        const [results] = await db.execute(sql);
        res.json(results);

    } catch (error) {
        console.error("Foods API error:", error);

        res.status(500).json({
            success: false,
            message: "Could not fetch foods."
        });
    }
});

// =====================================
// GET HIDDEN GEMS
// =====================================

app.get("/hidden-gems", async (req, res) => {
    try {
        const sql = `
            SELECT
                r.restaurant_id,
                r.name AS restaurant,
                r.delivery_time,
                r.delivery_charge,
                ROUND(AVG(f.rating), 1) AS avg_rating,
                COUNT(f.food_id) AS total_foods
            FROM restaurants r
            JOIN foods f
                ON r.restaurant_id = f.restaurant_id
            WHERE f.available = 1
            GROUP BY
                r.restaurant_id,
                r.name,
                r.delivery_time,
                r.delivery_charge
            HAVING AVG(f.rating) IS NOT NULL
            ORDER BY AVG(f.rating) DESC, total_foods ASC
        `;

        const [results] = await db.execute(sql);
        res.json(results);

    } catch (error) {
        console.error("Hidden gems error:", error);

        res.status(500).json({
            success: false,
            message: "Could not fetch hidden gems."
        });
    }
});

// =====================================
// PERSONALIZED FOOD RECOMMENDATIONS
// =====================================

app.get("/recommendations", async (req, res) => {
    try {
        const preferences = {
            mode: req.query.mode || "value",
            budget: Number(req.query.budget) || 0,
            minRating: Number(req.query.minRating) || 0,
            cuisine: req.query.cuisine || "All",
            diet: req.query.diet || "All",
            maxDeliveryTime: Number(req.query.maxDeliveryTime) || 0
        };

        if (!["value", "rating", "budget"].includes(preferences.mode)) {
            return res.status(400).json({
                success: false,
                message: "Invalid recommendation mode"
            });
        }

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

        const enginePath = path.join(
            __dirname,
            "dsa-engine",
            "recommendation.exe"
        );

        if (!fs.existsSync(enginePath)) {
            return res.status(500).json({
                success: false,
                message: "Recommendation engine executable not found. Compile recommendation.cpp first."
            });
        }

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
            console.error("Recommendation engine error:", error);

            if (!res.headersSent) {
                res.status(500).json({
                    success: false,
                    message: "Could not start recommendation engine"
                });
            }
        });

        cpp.on("close", code => {
            if (res.headersSent) return;

            if (code !== 0) {
                console.error(errorOutput);

                return res.status(500).json({
                    success: false,
                    message: "Recommendation engine failed"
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
                console.error("Invalid recommendation output:", error);

                res.status(500).json({
                    success: false,
                    message: "Could not read recommendation results"
                });
            }
        });

        cpp.stdin.write(JSON.stringify({
            foods,
            preferences
        }));

        cpp.stdin.end();

    } catch (error) {
        console.error("Recommendation API error:", error);

        res.status(500).json({
            success: false,
            message: "Could not generate recommendations"
        });
    }
});


// =====================================
// PLACE ORDER
// =====================================

app.post("/orders", authenticateToken, async (req, res) => {
    try {
        const {
            customer_name,
            customer_phone,
            delivery_address,
            food_id,
            quantity
        } = req.body;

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
                ON foods.restaurant_id = restaurants.restaurant_id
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

        const foodPrice = Number(food.price);
        const deliveryCharge = Number(food.delivery_charge);
        const total = foodPrice * qty + deliveryCharge;
        const deliveryTime = food.delivery_time + " min";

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

        const values = [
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

        const [result] = await db.execute(sql, values);

        res.status(201).json({
            success: true,
            message: "Order placed successfully",
            order: {
                order_id: result.insertId,
                food_name: food.name,
                restaurant: food.restaurant,
                quantity: qty,
                total,
                delivery_time: deliveryTime,
                order_status: "Placed"
            }
        });

    } catch (error) {
        console.error("Order placement error:", error);

        res.status(500).json({
            success: false,
            message: "Could not place order"
        });
    }
});


// =====================================
// GET CUSTOMER ORDER HISTORY
// =====================================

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
            orders
        });

    } catch (error) {
        console.error("Order history error:", error);

        res.status(500).json({
            success: false,
            message: "Could not fetch order history"
        });
    }
});


// =====================================
// CANCEL CUSTOMER ORDER
// =====================================



/* =====================================
   ORDER TRACKING API
===================================== */

app.get("/orders/:orderId", authenticateToken, async (req, res) => {

    try {

        const orderId = Number(req.params.orderId);

        if (!Number.isInteger(orderId) || orderId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid order ID"
            });
        }

        const [orders] = await db.execute(
            `SELECT
                order_id,
                food_name,
                restaurant,
                quantity,
                total,
                delivery_time,
                order_status,
                created_at
             FROM orders
             WHERE order_id = ? AND user_id = ?`,
            [orderId, req.user.user_id]
        );

        if (orders.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Order not found or you do not have permission to view it."
            });
        }

        res.json({
            success: true,
            order: orders[0]
        });

    } catch (error) {

        console.error("Order tracking error:", error);

        res.status(500).json({
            success: false,
            message: "Could not track order"
        });
    }
});


// =====================================
// ORDER TRACKING API
// =====================================

app.get("/orders/:orderId", async (req, res) => {
    try {
        const orderId = Number(req.params.orderId);

        if (!Number.isInteger(orderId) || orderId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid order ID"
            });
        }

        const [orders] = await db.execute(
            `SELECT
                order_id,
                food_name,
                restaurant,
                quantity,
                total,
                delivery_time,
                order_status,
                created_at
             FROM orders
             WHERE order_id = ?`,
            [orderId]
        );

        if (orders.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        res.json({
            success: true,
            order: orders[0]
        });

    } catch (error) {
        console.error("Order tracking error:", error);

        res.status(500).json({
            success: false,
            message: "Could not track order"
        });
    }
});


// =====================================
// COUPON APPLICATION API
// =====================================

app.post("/apply-coupon", (req, res) => {
    try {
        const { code, subtotal, delivery } = req.body;

        if (
            typeof code !== "string" ||
            !Number.isFinite(Number(subtotal)) ||
            !Number.isFinite(Number(delivery)) ||
            Number(subtotal) < 0 ||
            Number(delivery) < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid coupon details"
            });
        }

        const result = applyCoupon(
            code.trim(),
            Number(subtotal),
            Number(delivery)
        );

        res.json(result);

    } catch (error) {
        console.error("Coupon error:", error);

        res.status(500).json({
            success: false,
            message: "Could not apply coupon"
        });
    }
});


// =====================================
// FOOD CUSTOMIZATION API
// =====================================

app.get("/customization", (req, res) => {
    res.json(customizationOptions);
});


// =====================================
// TODAY'S SPECIALS API
// =====================================

app.get("/specials", (req, res) => {
    res.json(todaysSpecial);
});


// =====================================
// GET ALL CUSTOMER REVIEWS
// =====================================

app.get("/reviews", async (req, res) => {
    try {
        const [reviews] = await db.execute(
            `SELECT
                review_id,
                food_id,
                customer_name,
                rating,
                review_text,
                created_at
             FROM reviews
             ORDER BY created_at DESC`
        );

        res.json({
            success: true,
            reviews
        });

    } catch (error) {
        console.error("Reviews error:", error);

        res.status(500).json({
            success: false,
            message: "Could not fetch reviews"
        });
    }
});
// =====================================
// GET CUSTOMER REVIEWS
// =====================================

app.get("/reviews", async (req, res) => {
    try {
        const [reviews] = await db.execute(
            `SELECT * FROM reviews ORDER BY review_id DESC`
        );

        res.json({
            success: true,
            reviews: reviews
        });

    } catch (error) {
        console.error("Reviews loading error:", error);

        res.status(500).json({
            success: false,
            message: "Could not load reviews"
        });
    }
});


// =====================================
// SUBMIT CUSTOMER REVIEW
// =====================================

app.post("/reviews", async (req, res) => {
    try {
        const {
            customer_name,
            food_id,
            rating,
            review_text
        } = req.body;

        const id = Number(food_id);
        const stars = Number(rating);

        if (
            !customer_name?.trim() ||
            !review_text?.trim() ||
            customer_name.trim().length > 100 ||
            review_text.trim().length > 1000 ||
            !Number.isInteger(id) ||
            id <= 0 ||
            !Number.isInteger(stars) ||
            stars < 1 ||
            stars > 5
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter valid review details"
            });
        }

        const [foods] = await db.execute(
            "SELECT food_id FROM foods WHERE food_id = ?",
            [id]
        );

        if (foods.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Food item not found"
            });
        }

        const [result] = await db.execute(
            `INSERT INTO reviews
             (food_id, customer_name, rating, review_text)
             VALUES (?, ?, ?, ?)`,
            [
                id,
                customer_name.trim(),
                stars,
                review_text.trim()
            ]
        );

        res.status(201).json({
            success: true,
            message: "Review submitted successfully",
            review_id: result.insertId
        });

    } catch (error) {
        console.error("Review submission error:", error);

        res.status(500).json({
            success: false,
            message: "Could not submit review"
        });
    }
});


// =====================================
// DELIVERY PARTNER RANKING API
// =====================================

app.post("/api/rank-delivery", (req, res) => {
    try {
        const exePath = path.join(
            __dirname,
            "dsa-engine",
            "nlohmann",
            "delivery_ranking.exe"
        );

        if (!fs.existsSync(exePath)) {
            return res.status(500).json({
                success: false,
                message: "Delivery ranking engine not found"
            });
        }

        const cpp = spawn(exePath, [], {
            cwd: path.dirname(exePath),
            shell: false,
            stdio: ["pipe", "pipe", "pipe"],
            windowsHide: true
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
            console.error("Delivery ranking error:", error);

            if (!res.headersSent) {
                res.status(500).json({
                    success: false,
                    message: "Could not start delivery ranking engine"
                });
            }
        });

        cpp.on("close", code => {
            if (res.headersSent) return;

            if (code !== 0) {
                return res.status(500).json({
                    success: false,
                    message: "Delivery ranking engine failed",
                    details: errorOutput
                });
            }

            try {
                res.json(JSON.parse(output));
            } catch (error) {
                res.status(500).json({
                    success: false,
                    message: "Invalid delivery ranking response"
                });
            }
        });

        cpp.stdin.write(JSON.stringify(req.body));
        cpp.stdin.end();

    } catch (error) {
        console.error("Delivery ranking API error:", error);

        res.status(500).json({
            success: false,
            message: "Could not rank delivery partners"
        });
    }
});


// =====================================
// START SERVER ON PORT 5000
// =====================================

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
        console.error(
            "MySQL connection failed:",
            error.message
        );
    }
}

startServer();
