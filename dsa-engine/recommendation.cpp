
#include <limits>
#include <iostream>
#include <string>
#include <queue>
#include <vector>
#include <algorithm>
#include <cmath>
#include <nlohmann/json.hpp>

using namespace std;
using json = nlohmann::json;


// Food recommendation structure
struct Food {

    int food_id;

    string name;
    string cuisine;
    string diet;
    string restaurant;

    double price;
    double rating;
    double delivery_charge;
    double delivery_time;

    double total_cost;

    // Individual recommendation scores
    double rating_score;
    double price_score;
    double delivery_score;

    // Final recommendation score
    double score;
};


// Priority Queue comparator
// Higher score gets higher priority
struct CompareFood {

    bool operator()(const Food& a, const Food& b) const {

        if (a.score == b.score) {
            return a.food_id > b.food_id;
        }

        return a.score < b.score;
    }

};


// Convert JSON numeric values safely
double getNumber(const json& item, const string& key) {

    if (!item.contains(key) || item[key].is_null()) {
        return 0.0;
    }

    if (item[key].is_number()) {
        return item[key].get<double>();
    }

    if (item[key].is_string()) {

        try {
            return stod(item[key].get<string>());
        }

        catch (...) {
            return 0.0;
        }

    }

    return 0.0;
}


// Convert JSON text safely
string getString(const json& item, const string& key) {

    if (!item.contains(key) || item[key].is_null()) {
        return "";
    }

    if (item[key].is_string()) {
        return item[key].get<string>();
    }

    return item[key].dump();
}


// Calculate individual recommendation scores
// and calculate the final score
double calculateScore(
    Food& food,
    const string& mode,
    double maxPrice,
    double maxDeliveryTime,
    double minCost,
    double maxCost,
    double minDelivery,
    double maxDelivery
) {

    // 1. Rating score out of 100
    
 food.rating_score = max(
    0.0,
    min(100.0, (food.rating / 5.0) * 100.0)
);


    // 2. Affordability score


    if (maxPrice > 0) {

    // Budget-based affordability
    food.price_score = max(
        0.0,
        (1.0 - food.total_cost / maxPrice) * 100.0
    );

}

else {

    // Relative affordability when no budget is specified

    if (maxCost > minCost) {

        food.price_score =
            ((maxCost - food.total_cost) /
            (maxCost - minCost)) * 100.0;

    }

    else {

        // All eligible foods have the same cost
        food.price_score = 100.0;

    }

}

   // 3. Delivery score

if (maxDeliveryTime > 0) {

    // Delivery score based on user's time limit

    food.delivery_score = max(
        0.0,
        (1.0 - food.delivery_time / maxDeliveryTime) * 100.0
    );

}

else {

    // Relative delivery score when no time limit is specified

    if (maxDelivery > minDelivery) {

        food.delivery_score =
            ((maxDelivery - food.delivery_time) /
            (maxDelivery - minDelivery)) * 100.0;

    }

    else {

        // All eligible foods have the same delivery time
        food.delivery_score = 100.0;

    }

}

    // 4. Calculate final recommendation score

    if (mode == "rating") {

        return food.rating_score;

    }


    if (mode == "budget") {

        return
            0.70 * food.price_score +
            0.30 * food.rating_score;

    }


    // Default: Best Overall Value

    return
        0.50 * food.rating_score +
        0.30 * food.price_score +
        0.20 * food.delivery_score;

}


// Main function
int main() {

    string input;
    string line;


    // Receive JSON from Node.js

    while (getline(cin, line)) {
        input += line;
    }


    try {

        json request = json::parse(input);


        // Extract food records and preferences

        json foods = request["foods"];

        json preferences = request["preferences"];


        string mode =
            getString(preferences, "mode");


        if (
            mode != "rating" &&
            mode != "budget" &&
            mode != "value"
        ) {

            mode = "value";

        }


        double maxBudget =
            getNumber(preferences, "budget");


        double minRating =
            getNumber(preferences, "minRating");


        double maxDeliveryTime =
            getNumber(preferences, "maxDeliveryTime");


        string selectedCuisine =
            getString(preferences, "cuisine");


        string selectedDiet =
            getString(preferences, "diet");


        // Priority Queue

        priority_queue<
            Food,
            vector<Food>,
            CompareFood
        > pq;
        
        // Store foods that pass all filters
vector<Food> eligibleFoods;

// Track minimum and maximum total cost
double minCost = numeric_limits<double>::max();
double maxCost = numeric_limits<double>::lowest();

// Track minimum and maximum delivery time
double minDelivery = numeric_limits<double>::max();
double maxDelivery = numeric_limits<double>::lowest();

        // Process every food record dynamically

        for (const auto& item : foods) {

            Food food;


            food.food_id =
                static_cast<int>(
                    getNumber(item, "food_id")
                );


            food.name =
                getString(item, "name");


            food.cuisine =
                getString(item, "cuisine");


            food.diet =
                getString(item, "diet");


            food.restaurant =
                getString(item, "restaurant");


            food.price =
                getNumber(item, "price");


            food.rating =
                getNumber(item, "rating");


            food.delivery_charge =
                getNumber(item, "delivery_charge");


            food.delivery_time =
                getNumber(item, "delivery_time");


            // Calculate total cost

            food.total_cost =
                food.price + food.delivery_charge;


            // Apply hard filters


            // Budget filter

            if (
                maxBudget > 0 &&
                food.total_cost > maxBudget
            ) {

                continue;

            }


            // Minimum rating filter

            if (
                minRating > 0 &&
                food.rating < minRating
            ) {

                continue;

            }


            // Cuisine filter

            if (
                !selectedCuisine.empty() &&
                selectedCuisine != "All" &&
                food.cuisine != selectedCuisine
            ) {

                continue;

            }


            // Diet filter

            if (
                !selectedDiet.empty() &&
                selectedDiet != "All" &&
                food.diet != selectedDiet
            ) {

                continue;

            }


            // Delivery time filter

            if (
                maxDeliveryTime > 0 &&
                food.delivery_time > maxDeliveryTime
            ) {

                continue;

            }


            // Calculate individual scores
            // and final recommendation score

            // Store food after it passes all filters

eligibleFoods.push_back(food);

// Update minimum and maximum total cost

minCost = min(minCost, food.total_cost);

maxCost = max(maxCost, food.total_cost);

// Update minimum and maximum delivery time

minDelivery = min(minDelivery, food.delivery_time);

maxDelivery = max(maxDelivery, food.delivery_time);

        }

        // Calculate scores after finding the cost range

for (Food& food : eligibleFoods) {

   food.score = calculateScore(
    food,
    mode,
    maxBudget,
    maxDeliveryTime,
    minCost,
    maxCost,
    minDelivery,
    maxDelivery
);

    // Insert scored food into priority queue

    pq.push(food);

}
        // Prepare JSON response
        
        json result = json::array();


        while (!pq.empty()) {

            Food food = pq.top();

            pq.pop();


            result.push_back({

                {"food_id", food.food_id},

                {"name", food.name},

                {"cuisine", food.cuisine},

                {"diet", food.diet},

                {"price", food.price},

                {"rating", food.rating},

                {"restaurant", food.restaurant},

                {"delivery_time", food.delivery_time},

                {"delivery_charge", food.delivery_charge},

                {"total_cost", food.total_cost},


                // Individual score components

                {"rating_score",
                    round(food.rating_score * 100.0) / 100.0
                },

                {"price_score",
                    round(food.price_score * 100.0) / 100.0
                },

                {"delivery_score",
                    round(food.delivery_score * 100.0) / 100.0
                },


                // Final recommendation score

                {"score",
                    round(food.score * 100.0) / 100.0
                }

            });

        }


        // Return JSON to Node.js

        cout << result.dump() << endl;


    }

    catch (const exception& e) {

        cerr << "Recommendation error: "
             << e.what() << endl;

        return 1;

    }


    return 0;

}
