#include <iostream>
#include <string>
#include <queue>
#include <vector>
#include <algorithm>
#include <cctype>
#include <stdexcept>
#include <cmath>
#include <limits>
#include <random>
#include "json.hpp"

using namespace std;
using json = nlohmann::json;

// Food recommendation structure
struct Food {
    int food_id;
    string name;
    string cuisine;
    string diet;
    string restaurant;
    string category;
    vector<string> tags;

    double price;
    double rating;
    double delivery_charge;
    double delivery_time;
    bool available;
    double total_cost;

    double rating_score;
    double price_score;
    double delivery_score;

    double score;
};

// Convert text to lowercase
string toLowerCase(string str) {
    transform(
        str.begin(),
        str.end(),
        str.begin(),
        [](unsigned char c) {
            return static_cast<char>(tolower(c));
        }
    );

    return str;
}

// Safely read numeric values
double getNumber(const json& item, const string& key) {
    if (!item.contains(key) || item[key].is_null()) {
        return 0.0;
    }

    try {
        if (item[key].is_number()) {
            double value = item[key].get<double>();
            return isfinite(value) ? value : 0.0;
        }

        if (item[key].is_string()) {
            string value = item[key].get<string>();
            size_t position = 0;
            double number = stod(value, &position);

            if (position != value.length() || !isfinite(number)) {
                return 0.0;
            }

            return number;
        }
    }
    catch (...) {
        return 0.0;
    }

    return 0.0;
}

// Safely read text values
string getString(const json& item, const string& key) {
    if (!item.contains(key) || item[key].is_null()) {
        return "";
    }

    if (item[key].is_string()) {
        return item[key].get<string>();
    }

    return "";
}

// Read availability
bool getAvailability(const json& item) {
    if (!item.contains("available") || item["available"].is_null()) {
        return true;
    }

    const auto& value = item["available"];

    if (value.is_boolean()) {
        return value.get<bool>();
    }

    if (value.is_number()) {
        return value.get<double>() == 1;
    }

    if (value.is_string()) {
        string status = toLowerCase(value.get<string>());
        return status == "true" || status == "1" || status == "yes";
    }

    return false;
}

// Keep scores between 0 and 100
double clampScore(double score) {
    return max(0.0, min(100.0, score));
}

// Priority Queue comparator
struct CompareFood {
    bool operator()(const Food& a, const Food& b) const {
        if (a.score != b.score) {
            return a.score < b.score;
        }

        if (a.rating != b.rating) {
            return a.rating < b.rating;
        }

        if (a.total_cost != b.total_cost) {
            return a.total_cost > b.total_cost;
        }

        if (a.delivery_time != b.delivery_time) {
            return a.delivery_time > b.delivery_time;
        }

        return a.food_id > b.food_id;
    }
};

// Calculate recommendation scores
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
    // Rating score
    food.rating_score = clampScore(
        (food.rating / 5.0) * 100.0
    );

    // Price score
    if (maxPrice > 0) {
        food.price_score = clampScore(
            (1.0 - food.total_cost / maxPrice) * 100.0
        );
    }
    else if (maxCost > minCost) {
        food.price_score = clampScore(
            ((maxCost - food.total_cost) /
            (maxCost - minCost)) * 100.0
        );
        }
else {
        food.price_score = 100.0;
    }

    // Delivery score
double deliveryLimit = (maxDeliveryTime > 0)
                       ? maxDeliveryTime
                       : 60.0;

food.delivery_score = clampScore(
    (1.0 - food.delivery_time / deliveryLimit) * 100.0
);

    // Final recommendation score
    if (mode == "rating") {
        return food.rating_score;
    }

    if (mode == "budget") {
        return clampScore(
            0.70 * food.price_score +
            0.30 * food.rating_score
        );
    }

    // Smart Saver scoring
    if (mode == "smart_saver") {
        return clampScore(
            0.50 * food.price_score +
            0.30 * food.rating_score +
            0.20 * food.delivery_score
        );
    }

    return clampScore(
        0.50 * food.rating_score +
        0.30 * food.price_score +
        0.20 * food.delivery_score
    );
}

// Strict numeric validation
bool hasValidNumber(const json& item, const string& key) {
    if (!item.contains(key) || item[key].is_null()) {
        return false;
    }

    try {
        if (item[key].is_number()) {
            return isfinite(item[key].get<double>());
        }

        if (item[key].is_string()) {
            string value = item[key].get<string>();
            size_t position = 0;
            double number = stod(value, &position);

            return position == value.size() && isfinite(number);
        }
    }
    catch (...) {
            return false;}

    return false;
}

int main() {
    string input;
    string line;

    // Receive JSON from Node.js
    while (getline(cin, line)) {
        input += line;
    }

    try {
        json request = json::parse(input);

        // Validate JSON structure
        if (!request.is_object() ||
            !request.contains("foods") ||
            !request["foods"].is_array()) {
            throw runtime_error("Invalid food data");
        }

        json preferences = json::object();

        if (request.contains("preferences") &&
            request["preferences"].is_object()) {
            preferences = request["preferences"];
        }

        json foods = request["foods"];

        // Read preferences
        string mode = toLowerCase(
            getString(preferences, "mode")
        );

        if (mode != "rating" &&
            mode != "budget" &&
            mode != "value" &&
            mode != "smart_saver" &&
    mode != "surprise_me") {
            mode = "value";
        }

        double maxBudget = getNumber(preferences, "budget");
        double minRating = getNumber(preferences, "minRating");
        double maxDeliveryTime = getNumber(preferences, "maxDeliveryTime");

        // Ignore invalid preference limits
        if (preferences.contains("budget") && maxBudget <= 0) {
            cout << "[]" << endl;
    return 0;
}
        

        if (minRating < 0 || minRating > 5) {
            minRating = 0;
        }

        if (maxDeliveryTime < 0) {
            maxDeliveryTime = 0;
        }

        string selectedCuisine =
            toLowerCase(getString(preferences, "cuisine"));

        string selectedDiet =
            toLowerCase(getString(preferences, "diet"));
string selectedMood =
    toLowerCase(getString(preferences, "mood"));

        // Priority Queue
        priority_queue<
            Food,
            vector<Food>,
            CompareFood
        > pq;

        vector<Food> eligibleFoods;

        double minCost = numeric_limits<double>::max();
        double maxCost = numeric_limits<double>::lowest();

        double minDelivery = numeric_limits<double>::max();
        double maxDelivery = numeric_limits<double>::lowest();

        // Process food records
        for (const auto& item : foods) {

            if (!item.is_object()) {
                continue;
            }

            // Strict numeric validation
            if (
                !hasValidNumber(item, "food_id") ||
                !hasValidNumber(item, "price") ||
                !hasValidNumber(item, "rating") ||
                !hasValidNumber(item, "delivery_charge") ||
                !hasValidNumber(item, "delivery_time")
            ) {
                continue;
            }

            Food food{};

            food.food_id =
                static_cast<int>(getNumber(item, "food_id"));

            food.name = getString(item, "name");
            food.cuisine = getString(item, "cuisine");
            food.diet = getString(item, "diet");
            food.restaurant = getString(item, "restaurant");
food.category = getString(item, "category");
// Read food tags
if (item.contains("tags") && item["tags"].is_array()) {
    for (const auto& tag : item["tags"]) {
        if (tag.is_string()) {
            food.tags.push_back(
                toLowerCase(tag.get<string>())
            );
        }
    }
}
            food.price = getNumber(item, "price");
            food.rating = getNumber(item, "rating");

            food.delivery_charge =
                getNumber(item, "delivery_charge");

            food.delivery_time =
                getNumber(item, "delivery_time");

            food.available = getAvailability(item);

            // Validate food records
            if (
                food.food_id <= 0 ||
                food.name.empty() ||
                food.price < 0 ||
                food.rating < 0 ||
                food.rating > 5 ||
                food.delivery_charge < 0 ||
                food.delivery_time < 0
            ) {
                continue;
            }

            // Availability filter
            if (!food.available) {
                continue;
            }

            // Calculate total cost
            food.total_cost =
                food.price + food.delivery_charge;

            // Budget filter
            if (preferences.contains("budget") &&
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
                selectedCuisine != "all" &&
                toLowerCase(food.cuisine) != selectedCuisine
            ) {
                continue;
            }

            // Diet filter
            if (
                !selectedDiet.empty() &&
                selectedDiet != "all" &&
                toLowerCase(food.diet) != selectedDiet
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

            // Store eligible food
            eligibleFoods.push_back(food);

            // Update cost range
            minCost = min(minCost, food.total_cost);
            maxCost = max(maxCost, food.total_cost);

            // Update delivery range
            minDelivery = min(minDelivery, food.delivery_time);
            maxDelivery = max(maxDelivery, food.delivery_time);
        }

        // Calculate scores and insert into heap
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
            // Mood-Based Scoring
if (selectedMood == "happy") {
    if (food.category == "dessert" || food.category == "snacks") {
        food.score += 15;
    }
}
else if (selectedMood == "sad") {
    if (food.category == "comfort food") {
        food.score += 15;
    }
}
else if (selectedMood == "stressed") {
    if (food.category == "healthy") {
        food.score += 15;
    }
}
else if (selectedMood == "tired") {
    if (food.category == "quick") {
        food.score += 15;
    }
}
food.score = clampScore(food.score);
            pq.push(food);
        }

// Surprise Me feature
if (mode == "surprise_me" && !eligibleFoods.empty()) {

    // Generate a random number
    random_device rd;
    mt19937 gen(rd());

    // Select a random food index
    uniform_int_distribution<size_t> dist(
        0, eligibleFoods.size() - 1
    );

    // Get randomly selected food
    Food selectedFood = eligibleFoods[dist(gen)];

    // Keep only the randomly selected food in the priority queue
    priority_queue<Food, vector<Food>, CompareFood> randomPQ;

    randomPQ.push(selectedFood);

    pq = randomPQ;
}

        // Prepare JSON response
        json result = json::array();

        // Extract foods in ranked order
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
                {"available", food.available},

                {"rating_score",
                    round(food.rating_score * 100.0) / 100.0},

                {"price_score",
                    round(food.price_score * 100.0) / 100.0},

                {"delivery_score",
                    round(food.delivery_score * 100.0) / 100.0},

                {"score",
                    round(food.score * 100.0) / 100.0}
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