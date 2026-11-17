
#include <iostream>
#include <string>
#include <limits>
#include <queue>
#include <vector>
#include <algorithm>
#include <cmath>
#include <stdexcept>
#include "nlohmann/json.hpp"

using namespace std;
using json = nlohmann::json;


// ==========================================
// 1. FOOD STRUCTURE
// ==========================================

struct Food {

    int food_id = 0;

    string name;
    string cuisine;
    string diet;
    string restaurant;

    double price = 0;
    double rating = 0;
    double delivery_charge = 0;
    double delivery_time = 0;

    double total_cost = 0;

    // Customization options using normal arrays

    string chutneyOptions[10];
    string spiceOptions[10];
    string cheeseOptions[10];
    string onionOptions[10];

    // Number of available options

    int chutneyCount = 0;
    int spiceCount = 0;
    int cheeseCount = 0;
    int onionCount = 0;

    // Individual recommendation scores

    double rating_score = 0;
    double price_score = 0;
    double delivery_score = 0;
    double customization_score = 0;

    // Final recommendation score

    double score = 0;
};


// ==========================================
// 2. CUSTOMIZATION STRUCTURE
// ==========================================

struct Customization {

    string chutney;
    string spice;
    string cheese;
    string onion;

};


// ==========================================
// 3. USER PREFERENCE STRUCTURE
// ==========================================

struct UserPreference {

    int userId = 0;
    Customization preference;

};

const int MAX_USERS = 100;

UserPreference users[MAX_USERS];

int userCount = 0;


// Save user customization using normal array

void saveCustomization(int userId, Customization c) {

    for (int i = 0; i < userCount; i++) {

        if (users[i].userId == userId) {

            users[i].preference = c;
            return;

        }
    }

    if (userCount < MAX_USERS) {

        users[userCount].userId = userId;
        users[userCount].preference = c;

        userCount++;
    }
}


// ==========================================
// 4. PRIORITY QUEUE COMPARATOR
// ==========================================

struct CompareFood {

    bool operator()(const Food& a, const Food& b) const {

        if (a.score == b.score) {

            return a.food_id > b.food_id;

        }

        return a.score < b.score;
    }
};


// ==========================================
// 5. SAFE JSON NUMBER CONVERSION
// ==========================================

double getNumber(const json& item, const string& key) {

    if (!item.is_object() ||
        !item.contains(key) ||
        item[key].is_null()) {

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


// ==========================================
// 6. SAFE JSON STRING CONVERSION
// ==========================================

string getString(const json& item, const string& key) {

    if (!item.is_object() ||
        !item.contains(key) ||
        item[key].is_null()) {

        return "";
    }

    if (item[key].is_string()) {

        return item[key].get<string>();

    }

    return item[key].dump();
}


// ==========================================
// 7. LOAD JSON ARRAY INTO NORMAL C++ ARRAY
// ==========================================

void loadStringArray(
    const json& item,
    const string& key,
    string options[],
    int& count
) {

    count = 0;

    if (!item.is_object() ||
        !item.contains(key) ||
        !item[key].is_array()) {

        return;
    }

    for (const auto& value : item[key]) {

        if (value.is_string() && count < 10) {

            options[count] = value.get<string>();

            count++;
        }
    }
}


// ==========================================
// 8. LINEAR SEARCH FOR CUSTOMIZATION
// ==========================================

bool checkOption(
    const string options[],
    int count,
    const string& required
) {

    for (int i = 0; i < count; i++) {

        if (options[i] == required) {

            return true;

        }
    }

    return false;
}


// ==========================================
// 9. CALCULATE CUSTOMIZATION SCORE
// ==========================================

double calculateCustomizationScore(
    const Food& food,
    const Customization& preference
) {

    int totalPreferences = 0;
    int matchedPreferences = 0;


    // Chutney

    if (!preference.chutney.empty()) {

        totalPreferences++;

        if (checkOption(
            food.chutneyOptions,
            food.chutneyCount,
            preference.chutney
        )) {

            matchedPreferences++;

        }
    }


    // Spice

    if (!preference.spice.empty()) {

        totalPreferences++;

        if (checkOption(
            food.spiceOptions,
            food.spiceCount,
            preference.spice
        )) {

            matchedPreferences++;

        }
    }


    // Cheese

    if (!preference.cheese.empty()) {

        totalPreferences++;

        if (checkOption(
            food.cheeseOptions,
            food.cheeseCount,
            preference.cheese
        )) {

            matchedPreferences++;

        }
    }


    // Onion

    if (!preference.onion.empty()) {

        totalPreferences++;

        if (checkOption(
            food.onionOptions,
            food.onionCount,
            preference.onion
        )) {

            matchedPreferences++;

        }
    }


    if (totalPreferences == 0) {

        return 0.0;

    }


    return (matchedPreferences * 100.0) /
           totalPreferences;

}


// ==========================================
// 10. CALCULATE RECOMMENDATION SCORE
// ==========================================

double calculateScore(

    Food& food,
    const string& mode,
    double maxPrice,
    double maxDeliveryTime,
    double minCost,
    double maxCost,
    double minDelivery,
    double maxDelivery,
    const Customization& preference

) {

    // 1. RATING SCORE

    food.rating_score = max(
        0.0,
        min(100.0, (food.rating / 5.0) * 100.0)
    );


    // 2. PRICE SCORE

    if (maxPrice > 0) {

        food.price_score = max(
            0.0,
            min(100.0,
                (1.0 - food.total_cost / maxPrice) * 100.0)
        );

    }

    else {

        if (maxCost > minCost) {

            food.price_score =
                ((maxCost - food.total_cost) /
                (maxCost - minCost)) * 100.0;

        }

        else {

            food.price_score = 100.0;

        }
    }


    // 3. DELIVERY SCORE

    if (maxDeliveryTime > 0) {

        food.delivery_score = max(
            0.0,
            min(100.0,
                (1.0 - food.delivery_time /
                maxDeliveryTime) * 100.0)
        );

    }

    else {

        if (maxDelivery > minDelivery) {

            food.delivery_score =
                ((maxDelivery - food.delivery_time) /
                (maxDelivery - minDelivery)) * 100.0;

        }

        else {

            food.delivery_score = 100.0;

        }
    }


    // 4. CUSTOMIZATION SCORE

    food.customization_score =
        calculateCustomizationScore(food, preference);


    // 5. RATING MODE

    if (mode == "rating") {

        return food.rating_score;

    }


    // 6. BUDGET MODE

    if (mode == "budget") {

        return
            0.70 * food.price_score +
            0.30 * food.rating_score;

    }


    // 7. CHECK USER CUSTOMIZATION

    bool hasCustomization =

        !preference.chutney.empty() ||
        !preference.spice.empty() ||
        !preference.cheese.empty() ||
        !preference.onion.empty();


    // 8. NORMAL VALUE MODE

    if (!hasCustomization) {

        return
            0.50 * food.rating_score +
            0.30 * food.price_score +
            0.20 * food.delivery_score;

    }


    // 9. PERSONALIZED VALUE MODE

    return
        0.45 * food.rating_score +
        0.25 * food.price_score +
        0.20 * food.delivery_score +
        0.10 * food.customization_score;

}


// ==========================================
// 11. MAIN FUNCTION
// ==========================================

int main() {

    string input;
    string line;

    // Receive JSON from Node.js

    while (getline(cin, line)) {

        input += line;

    }


    try {

        // Parse JSON

        json request = json::parse(input);


        // Validate food data

        if (!request.is_object() ||
            !request.contains("foods") ||
            !request["foods"].is_array()) {

            throw runtime_error("Invalid foods data");

        }


        json foods = request["foods"];

        json preferences = request.value(
            "preferences", json::object()
        );


        if (!preferences.is_object()) {

            throw runtime_error("Invalid preferences data");

        }


        // ==================================
        // READ USER PREFERENCES
        // ==================================

        string mode = getString(preferences, "mode");


        if (mode != "rating" &&
            mode != "budget" &&
            mode != "value") {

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


        // ==================================
        // READ CUSTOMIZATION PREFERENCES
        // ==================================

        int userId = static_cast<int>(
            getNumber(request, "userId")
        );


        Customization desiredCustomization;


        json custom = preferences.value(
            "customization", json::object()
        );


        if (custom.is_object()) {

            desiredCustomization.chutney =
                getString(custom, "chutney");

            desiredCustomization.spice =
                getString(custom, "spice");

            desiredCustomization.cheese =
                getString(custom, "cheese");

            desiredCustomization.onion =
                getString(custom, "onion");

        }


        // Save user customization

        if (userId > 0) {

            saveCustomization(
                userId,
                desiredCustomization
            );

        }


        // ==================================
        // PRIORITY QUEUE
        // ==================================

        priority_queue<
            Food,
            vector<Food>,
            CompareFood
        > pq;


        // Store eligible foods

        vector<Food> eligibleFoods;


        double minCost = numeric_limits<double>::max();

        double maxCost = numeric_limits<double>::lowest();


        double minDelivery = numeric_limits<double>::max();

        double maxDelivery = numeric_limits<double>::lowest();


        // ==================================
        // PROCESS FOOD RECORDS
        // ==================================

        for (const auto& item : foods) {

            Food food;


            // Read food details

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


            // Read restaurant customization options

            json options = item.value(
                "customization", json::object()
            );


            if (options.is_object()) {

                loadStringArray(
                    options,
                    "chutney",
                    food.chutneyOptions,
                    food.chutneyCount
                );


                loadStringArray(
                    options,
                    "spice",
                    food.spiceOptions,
                    food.spiceCount
                );


                loadStringArray(
                    options,
                    "cheese",
                    food.cheeseOptions,
                    food.cheeseCount
                );


                loadStringArray(
                    options,
                    "onion",
                    food.onionOptions,
                    food.onionCount
                );

            }


            // Calculate total cost

            food.total_cost =
                food.price + food.delivery_charge;


            // ==================================
            // APPLY FILTERS
            // ==================================


            // Budget filter

            if (maxBudget > 0 &&
                food.total_cost > maxBudget) {

                continue;

            }


            // Minimum rating filter

            if (minRating > 0 &&
                food.rating < minRating) {

                continue;

            }


            // Cuisine filter

            if (!selectedCuisine.empty() &&
                selectedCuisine != "All" &&
                food.cuisine != selectedCuisine) {

                continue;

            }


            // Diet filter

            if (!selectedDiet.empty() &&
                selectedDiet != "All" &&
                food.diet != selectedDiet) {

                continue;

            }


            // Delivery time filter

            if (maxDeliveryTime > 0 &&
                food.delivery_time > maxDeliveryTime) {

                continue;

            }


            // Store eligible foods

            eligibleFoods.push_back(food);


            // Update minimum and maximum cost

            minCost = min(minCost, food.total_cost);

            maxCost = max(maxCost, food.total_cost);


            // Update minimum and maximum delivery

            minDelivery = min(
                minDelivery, food.delivery_time
            );

            maxDelivery = max(
                maxDelivery, food.delivery_time
            );

        }


        // ==================================
        // CALCULATE SCORES
        // ==================================

        for (Food& food : eligibleFoods) {

            food.score = calculateScore(

                food,
                mode,
                maxBudget,
                maxDeliveryTime,
                minCost,
                maxCost,
                minDelivery,
                maxDelivery,
                desiredCustomization

            );


            // Insert into priority queue

            pq.push(food);

        }


        // ==================================
        // PREPARE JSON RESPONSE
        // ==================================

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


                // Individual recommendation scores

                {"rating_score",
                    round(food.rating_score * 100.0) / 100.0
                },

                {"price_score",
                    round(food.price_score * 100.0) / 100.0
                },

                {"delivery_score",
                    round(food.delivery_score * 100.0) / 100.0
                },

                {"customization_score",
                    round(food.customization_score * 100.0) / 100.0
                },


                // Final recommendation score

                {"score",
                    round(food.score * 100.0) / 100.0
                }

            });

        }


        // ==================================
        // RETURN JSON TO NODE.JS
        // ==================================

        cout << result.dump() << endl;

    }

    catch (const exception& e) {

        cerr << "Recommendation error: "
             << e.what() << endl;

        return 1;

    }


    return 0;

}
