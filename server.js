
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
