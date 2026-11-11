
require("dotenv").config();

const express = require("express");
const mysql = require("mysql2/promise");
const cors = require("cors");
const { spawn } = require("child_process");
const path = require("path");
const fs = require("fs");
const app = express();

app.use(cors());
app.use(express.json());
const { applyCoupon } = require("./coupons");
const customizationOptions = require("./customization");
const todaysSpecial = require("./special");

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

// Test route
app.get("/", (req, res) => {
    res.send("Nom Nom Backend is running!");
});

 // GET ALL FOODS

app.get("/foods", async (req, res) => {
console.log("UPDATED FOODS ROUTE HIT!");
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
            ON foods.restaurant_id =
               restaurants.restaurant_id
        `;

        const [results] = await db.execute(sql);
console.log("FIRST FOOD FROM DB:", results[0]);
        // DEBUG: Check database food records
        console.log("TOTAL FOODS:", results.length);

        // DEBUG: Check available cuisines
        console.log(
            "DATABASE CUISINES:",
            [...new Set(results.map(f => f.cuisine))]
        );

        // Send food records to frontend
        res.json(results);

    } catch (error) {
console.error("========== FOODS API ERROR ==========");
    console.error("Message:", error.message);
    console.error("Code:", error.code);
    console.error("SQL State:", error.sqlState);
    console.error("Full Error:", error);
    console.error("=====================================");

    res.status(500).json({
        error: "Could not fetch foods",
        details: error.message,
        code: error.code
    });

}
     

});

console.log("HIDDEN GEMS ROUTE REGISTERED");
// GET HIDDEN GEMS
app.get("/hidden-gems", async (req, res) => {
    console.log("HIDDEN GEMS API HIT");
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
            ORDER BY
                AVG(f.rating) DESC,
                total_foods ASC
        `;

        const [results] = await db.execute(sql);

        res.json(results);

    } catch (error) {
        console.error("========== FOODS API ERROR ==========");
    console.error("Error message:", error.message);
    console.error("Error code:", error.code);
    console.error("SQL state:", error.sqlState);
    console.error("Full error:", error);
    console.error("=====================================");

    res.status(500).json({
        error: "Could not fetch foods",
        details: error.message,
        code: error.code
    });

}
});

// POST ORDERS
app.post("/orders", async (req, res) => {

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
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        const [result] = await db.execute(sql, [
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
        ]);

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


    // GET ORDER DETAILS FOR TRACKING
app.get("/orders/:orderId", async (req, res) => {

    // Yahan poora GET API code paste hoga

});

// ===================================
// CUSTOMER REVIEWS API
// ===================================


// GET ALL REVIEWS
app.get("/reviews", async (req, res) => {

    try {

        const sql = `
            SELECT
                review_id,
                food_id,
                customer_name,
                rating,
                review_text,
                created_at
            FROM reviews
            ORDER BY created_at DESC
        `;

        const [results] = await db.execute(sql);

        res.json({
            success: true,
            reviews: results
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Could not fetch reviews"
        });

    }

});


// POST A NEW REVIEW

app.post("/apply-coupon", (req, res) => {
    const { code, subtotal, delivery } = req.body;

    const result = applyCoupon(code, subtotal, delivery);

    res.json(result);
});

app.get("/customization", (req, res) => {
    res.json(customizationOptions);
});

app.get("/specials", (req, res) => {
    res.json(todaysSpecial);
});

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

        // Check whether food exists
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

        // Save review
        const sql = `
            INSERT INTO reviews
            (food_id, customer_name, rating, review_text)
            VALUES (?, ?, ?, ?)
        `;

        const [result] = await db.execute(sql, [
            id,
            customer_name.trim(),
            stars,
            review_text.trim()
        ]);

        res.status(201).json({

            success: true,

            message: "Review submitted successfully",

            review_id: result.insertId

        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Could not submit review"
        });
    }
});



// RECOMMENDATION API
console.log("RECOMMENDATION ROUTE LOADED");
app.post("/api/recommend", async (req, res) => {
console.log("RECOMMEND API HIT");
    try {
        const { budget, cuisine, diet } = req.body;
console.log("SELECTED PREFERENCES:", {
    budget,
    cuisine,
    diet
});
        // 1. Fetch food data from MySQL
        const sql = `
            SELECT
                foods.available,
                foods.food_id,
                foods.name,
                foods.cuisine,
                foods.price,
                foods.diet,
                foods.category,
                foods.rating,
                restaurants.name AS restaurant,
                restaurants.location,
                restaurants.delivery_time,
                restaurants.delivery_charge
            FROM foods
            JOIN restaurants
            ON foods.restaurant_id = restaurants.restaurant_id
        `;

        const [results] = await db.execute(sql);

        // 2. Convert numeric values for C++ validation
        const foods = results.map(food => ({
            ...food,
            food_id: food.food_id == null ? null : Number(food.food_id),
            price: food.price == null ? null : Number(food.price),
            rating: food.rating == null ? null : Number(food.rating),
            delivery_time: food.delivery_time == null ? null : Number(food.delivery_time),
            delivery_charge: food.delivery_charge == null ? null : Number(food.delivery_charge)
        }));

        // 3. Prepare JSON expected by C++
        const inputData = {
            foods: foods,
            preferences: {
                budget: Number(budget),
                cuisine: cuisine,
                diet: diet,
                mode: "value"
            }
        };

        // 4. Start C++ engine
        const exePath = path.join(
            __dirname,
            "dsa-engine",
            "nomnom_recommender.exe"
        );
console.log("EXE PATH:", exePath);
console.log("FILE EXISTS:", fs.existsSync(exePath));
console.log("CURRENT DIRECTORY:", __dirname);
       const cpp = spawn(exePath, [], {
    cwd: path.dirname(exePath),
    shell: false,
    stdio: ["pipe", "pipe", "pipe"],
    windowsHide: true
});
console.log("C++ PROCESS CREATED");
console.log("C++ PID:", cpp.pid);
        let output = "";

        cpp.stdout.on("data", data => {
            output += data.toString();
        });

        cpp.stderr.on("data", data => {
            console.log("C++ Error:", data.toString());
        });
cpp.on("error", error => {
    console.error("C++ Process Error:", {
        message: error.message,
        code: error.code,
        path: error.path,
        errno: error.errno
    });

    if (!res.headersSent) {
        res.status(500).json({
            error: "Could not start recommendation engine",
            details: error.message
        });
    }
});

        cpp.on("close", code => {

            if (res.headersSent) return;

            if (code !== 0) {
                return res.status(500).json({
                    error: "Recommendation engine failed"
                });
            }

            try {
                res.json(JSON.parse(output));
            } catch (error) {
                console.error("JSON Parse Error:", error.message);

                res.status(500).json({
                    error: "Invalid C++ response"
                });
            }
        });

        // 5. Send foods + preferences to C++
        cpp.stdin.write(JSON.stringify(inputData));
        cpp.stdin.end();

    } catch (error) {

        console.error("Recommendation API Error:", error);

        res.status(500).json({
            error: "Could not process recommendations"
        });
    }
});

// DELIVERY PARTNER RANKING API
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
                error: "Delivery ranking engine not found"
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
            if (!res.headersSent) {
                res.status(500).json({
                    error: error.message
                });
            }
        });

        cpp.on("close", code => {
            if (res.headersSent) return;

            if (code !== 0) {
                return res.status(500).json({
                    error: "Delivery ranking engine failed",
                    details: errorOutput
                });
            }

            try {
                res.json(JSON.parse(output));
            } catch (error) {
                res.status(500).json({
                    error: "Invalid delivery ranking response"
                });
            }
        });

        cpp.stdin.write(JSON.stringify(req.body));
        cpp.stdin.end();

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});


console.log("REGISTERED ROUTES:");

app.router.stack.forEach((layer) => {

    if (layer.route) {
        console.log(
            Object.keys(layer.route.methods),
            layer.route.path
        );
    }
});

    // START SERVER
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