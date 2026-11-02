
const { spawn } = require("child_process");
const path = require("path");
require("dotenv").config();

const express = require("express");
const mysql = require("mysql2/promise");
const cors = require("cors");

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
