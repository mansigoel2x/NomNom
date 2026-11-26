
/* =========================================
   NOM NOM - FOOD DISCOVERY SYSTEM
========================================= */

// 1. GET HTML ELEMENTS

const findFoodBtn = document.getElementById("findFoodBtn");
const searchInput = document.getElementById("searchInput");

const cuisine = document.getElementById("cuisine");
const budget = document.getElementById("budget");
const diet = document.getElementById("diet");
const rating = document.getElementById("rating");

const resultContainer = document.getElementById("results");


// 2. FOOD DATA

let foods = [];
let currentSort = "default";

// DSA recommendation system
let activeRecommendationMode = null;
let recommendedFoods = null;


// 3. INITIALIZE FOOD GRID AND SORTING

const foodGrid = document.createElement("div");
foodGrid.className = "food-grid";

const sortContainer = document.createElement("div");

sortContainer.className = "sort-container";

sortContainer.innerHTML = `
    <label for="sortFood">Sort by:</label>

    <select id="sortFood">
        <option value="default">Recommended</option>
        <option value="price-low">Price: Low to High</option>
        <option value="price-high">Price: High to Low</option>
        <option value="rating">Highest Rated</option>
        <option value="delivery">Fastest Delivery</option>
    </select>
`;

const sortSelect = sortContainer.querySelector("#sortFood");

resultContainer.appendChild(sortContainer);
resultContainer.appendChild(foodGrid);


// 4. LOAD FOOD FROM MYSQL DATABASE

async function loadFoods() {

    foodGrid.innerHTML = `
        <div class="loading-message">
            <h2>Finding something delicious...</h2>
            <p>Loading your food collection.</p>
        </div>
    `;

    try {

        const response = await fetch(
    "http://localhost:5000/foods"
);
        if (!response.ok) {
            throw new Error("Could not fetch food data");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
            throw new Error("Invalid food data received");
        }

        foods = data;

        console.log("Foods loaded successfully:", foods);

        // Display all foods immediately
        applyFilters();

    }

    catch (error) {

        console.error("Food loading error:", error);

        foodGrid.innerHTML = `
            <div class="no-results">
                <h2>Oops! Something went wrong.</h2>
                <p>We couldn't load your food collection.</p>
                <p>Make sure your Node.js server is running.</p>
                <button onclick="loadFoods()">
                    TRY AGAIN
                </button>
            </div>
        `;

    }

}


// =========================================
// DSA RECOMMENDATION API
// =========================================

async function getRecommendations(mode) {

    activeRecommendationMode = mode;

    const status = document.getElementById("recommendationStatus");

    const buttons = document.querySelectorAll(".recommendation-btn");

    // Highlight selected recommendation mode

    buttons.forEach(function(button) {

        button.classList.toggle(
            "active",
            button.dataset.mode === mode
        );

    });

    status.textContent =
        "Our DSA engine is finding your best matches...";

    try {

        const params = new URLSearchParams();

        params.set("mode", mode);

       params.set(
    "budget",
    budget.value.trim() === "" ? 0 : Number(budget.value)
);

        params.set("minRating", rating.value);

        const selectedCuisine = cuisine.value;
        const selectedDiet = diet.value;

        // Convert cuisine into backend format

        params.set(
            "cuisine",
            selectedCuisine === "all"
                ? "All"
                : selectedCuisine === "fast-food"
                    ? "Fast Food"
                    : selectedCuisine.charAt(0).toUpperCase() +
                      selectedCuisine.slice(1)
        );

        // Convert diet into backend format

        params.set(
            "diet",
            selectedDiet === "all"
                ? "All"
                : selectedDiet
                    .split("-")
                    .map(word =>
                        word.charAt(0).toUpperCase() +
                        word.slice(1)
                    )
                    .join("-")
        );

        params.set("maxDeliveryTime", 0);

        // Call Node.js recommendation API
        const response = await fetch(
    `http://localhost:5000/recommendations?${params.toString()}`
);

        if (!response.ok) {
            throw new Error("Recommendation request failed");
        }

        const data = await response.json();

        if (
            !data.success ||
            !Array.isArray(data.recommendations)
        ) {
            throw new Error("Invalid recommendation data");
        }

        recommendedFoods = data.recommendations;

        status.textContent =
            `${recommendedFoods.length} recommendations found using ${
                mode === "value"
                    ? "Best Overall Value"
                    : mode === "rating"
                        ? "Highest Rated"
                        : "Budget Friendly"
            }.`;

        // Display C++ ranked recommendations

        displayResults(recommendedFoods);

    }

    catch (error) {

        console.error("Recommendation error:", error);

        recommendedFoods = null;

        status.textContent =
            "Could not load recommendations. Please check that your backend is running.";

    }

}


// =========================================
// RECOMMENDATION BUTTON EVENTS
// =========================================

document.querySelectorAll(".recommendation-btn")
    .forEach(function(button) {

        button.addEventListener("click", function() {

            const mode = button.dataset.mode;

            getRecommendations(mode);

        });

    });
// SMART RECOMMENDATIONS MAIN BUTTON
const smartRecommendButton = document.getElementById("recommendBtn");

if (smartRecommendButton) {
    smartRecommendButton.addEventListener("click", async function () {

        const status = document.getElementById("recommendationStatus");

        if (status) {
            status.textContent = "Finding your best food matches...";
        }

        await getRecommendations("value");

        document.getElementById("results").scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    });
}

// 5. APPLY ALL FILTERS

function applyFilters() {

    // Manual search/filtering returns to normal food collection

    activeRecommendationMode = null;
    recommendedFoods = null;

    const status = document.getElementById("recommendationStatus");

    if (status) {

        status.textContent =
            "Showing food based on your search and filters. Select a recommendation mode to use the DSA engine.";

    }

    document.querySelectorAll(".recommendation-btn")
        .forEach(function(button) {

            button.classList.remove("active");

        });


    const searchValue = searchInput.value
        .toLowerCase()
        .trim();

    const cuisineValue = cuisine.value;

   const budgetValue =
    budget.value.trim() === ""
        ? Infinity
        : Number(budget.value);
    const dietValue = diet.value;

    const ratingValue = Number(rating.value);


    // Filter food records

    let filteredFoods = foods.filter(function(food) {

        const foodName = String(food.name || "")
            .toLowerCase();

        const foodCuisine = String(food.cuisine || "")
            .toLowerCase();

        const foodDiet = String(food.diet || "")
            .toLowerCase()
            .replace(/\s+/g, "-");


        // Search by food name or restaurant

        const matchesSearch =
            searchValue === "" ||
            foodName.includes(searchValue) ||
            String(food.restaurant || "")
                .toLowerCase()
                .includes(searchValue);


        // Cuisine filter

        const selectedCuisine =
            cuisineValue.replace("-", " ");

        const matchesCuisine =
            cuisineValue === "all" ||
            foodCuisine.includes(selectedCuisine);


        // Budget filter
       const totalCost =
    Number(food.price) + Number(food.delivery_charge);

const matchesBudget =
    totalCost <= budgetValue;

        // Diet filter

        const matchesDiet =
            dietValue === "all" ||
            foodDiet === dietValue;


        // Rating filter

        const matchesRating =
            Number(food.rating) >= ratingValue;


        return (
            matchesSearch &&
            matchesCuisine &&
            matchesBudget &&
            matchesDiet &&
            matchesRating
        );

    });


    // 6. SORTING

    if (currentSort === "price-low") {

        filteredFoods.sort(function(a, b) {

            return Number(a.price) - Number(b.price);

        });

    }

    else if (currentSort === "price-high") {

        filteredFoods.sort(function(a, b) {

            return Number(b.price) - Number(a.price);

        });

    }

    else if (currentSort === "rating") {

        filteredFoods.sort(function(a, b) {

            return Number(b.rating) - Number(a.rating);

        });

    }

    else if (currentSort === "delivery") {

        filteredFoods.sort(function(a, b) {

            return Number(a.delivery_time) -
                   Number(b.delivery_time);

        });

    }


    displayResults(filteredFoods);

}


// =========================================
// DSA RECOMMENDATION EXPLANATION
// =========================================

function getRecommendationExplanation(food) {

    const customerRating = Number(food.rating || 0).toFixed(1);

    const totalCost =
        Number(food.price || 0) +
        Number(food.delivery_charge || 0);

    if (activeRecommendationMode === "rating") {

        return `Ranked using its customer rating of ${customerRating}/5. Rating is the deciding factor in this mode.`;

    }

    if (activeRecommendationMode === "budget") {

        return `Ranked by affordability and customer rating. Total cost including delivery: ₹${totalCost.toFixed(0)}.`;

    }

    if (activeRecommendationMode === "value") {

        return `Ranked using rating, affordability and delivery speed. Total cost including delivery: ₹${totalCost.toFixed(0)}; delivery time: ${Number(food.delivery_time || 0)} minutes.`;

    }

    return "";

}


// Show the score components used by the selected recommendation mode

function getRecommendationScoreDetails(food) {

    const ratingScore = Number(food.rating_score);
    const priceScore = Number(food.price_score);
    const deliveryScore = Number(food.delivery_score);

    function formatScore(value) {

        return Number.isFinite(value)
            ? `${value.toFixed(0)}/100`
            : "N/A";

    }

    let components = [];

    if (activeRecommendationMode === "rating") {

        components = [
            ["Rating", formatScore(ratingScore)]
        ];

    }

    else if (activeRecommendationMode === "budget") {

        components = [
            ["Affordability", formatScore(priceScore)],
            ["Rating", formatScore(ratingScore)]
        ];

    }

    else if (activeRecommendationMode === "value") {

        components = [
            ["Rating", formatScore(ratingScore)],
            ["Affordability", formatScore(priceScore)],
            ["Delivery", formatScore(deliveryScore)]
        ];

    }

    if (components.length === 0) {
        return "";
    }

    return `
        <div class="dsa-score-details"
             style="display:flex; flex-wrap:wrap; gap:6px; margin:0 0 14px;">

            ${components.map(function(component) {

                return `
                    <span style="
                        display:inline-block;
                        padding:6px 8px;
                        border-radius:7px;
                        background:#fff3e8;
                        color:#8a4b18;
                        font-size:10px;
                        line-height:1.4;
                    ">
                        ${component[0]}:
                        <strong>${component[1]}</strong>
                    </span>
                `;

            }).join("")}

        </div>
    `;

}


// 7. DISPLAY FOOD CARDS

function displayResults(results) {

    foodGrid.innerHTML = "";

    const oldCount = document.getElementById("resultCount");

    if (oldCount) {
        oldCount.remove();
    }

    const count = document.createElement("p");

    count.id = "resultCount";
    count.className = "result-count";

    count.textContent = activeRecommendationMode
        ? `Showing ${results.length} DSA-recommended food items`
        : `Showing ${results.length} of ${foods.length} food items`;

    sortContainer.insertAdjacentElement("afterend", count);


    if (results.length === 0) {

        foodGrid.innerHTML = `
            <div class="no-results">
                <h2>No food found 😔</h2>
                <p>Try changing your search or filters.</p>
            </div>
        `;

        return;

    }


    results.forEach(function(food) {

        const card = document.createElement("article");

        card.className = "food-card";


        // Food image

        // Food image

// Food image

// Food image

const foodName = String(food.name || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");

const imageAliases = {
    "chicken momo": "chicken momo",
    "veg spring roll": "veg spring roll",
    "vegetable spring roll": "veg spring roll",
    "steamed vegetable momo": "steamed vegetable momo",
    "vegetable clear soup": "vegetable clear soup",
    "cheese garlic bread": "cheese garlic bread"
};

const imageKey = imageAliases[foodName] || foodName;

const imageUrl = foodImages[imageKey] || food.image || "";
console.log("Food:", food.name, "| Image URL:", imageUrl);

const imageContent = imageUrl
    ? `
        <img
            src="${escapeHTML(imageUrl)}"
            alt="${escapeHTML(food.name)}"
            style="width:100%; height:200px; object-fit:cover;"
            onerror="this.onerror=null; this.style.display='none'; this.nextElementSibling.style.display='flex';"
        >
        <div class="food-fallback" style="display:none">
            🍽️
        </div>
      `
    : `
        <div class="food-fallback">
            🍽️
        </div>
      `;

card.innerHTML = `

            <div class="food-image">

                ${imageContent}

                <span class="food-rating">
                    ⭐ ${escapeHTML(food.rating)}
                </span>

            </div>

            <div class="food-card-content">

                <div class="food-card-labels">

                    <span class="food-cuisine">
                        ${escapeHTML(food.cuisine)}
                    </span>

                    ${
                        activeRecommendationMode !== null &&
                        food.score !== undefined &&
                        food.score !== null &&
                        Number.isFinite(Number(food.score))

                            ? `
                                <span class="dsa-score">
                                    DSA SCORE:
                                    ${Number(food.score).toFixed(0)}/100
                                </span>
                              `

                            : ""
                    }

                </div>

                ${
                    activeRecommendationMode !== null
                        ? `
                            <p class="dsa-explanation">
                                <strong>Why this match?</strong>
                                ${escapeHTML(getRecommendationExplanation(food))}
                            </p>

                            ${getRecommendationScoreDetails(food)}
                          `
                        : ""
                }

                <h3>
                    ${escapeHTML(food.name)}
                </h3>

                <p class="restaurant-name">
                    🍴 ${escapeHTML(food.restaurant)}
                </p>

                <div class="food-info">

                    <strong>
                        ₹${Number(food.price).toFixed(0)}
                    </strong>

                    <span>
                        ⭐ ${escapeHTML(food.rating)}
                    </span>

                </div>

                <div class="delivery-info">

                    <span>
                        🚚 ${escapeHTML(food.delivery_time)} min
                    </span>

                    <span>
                        ₹${Number(food.delivery_charge).toFixed(0)} delivery
                    </span>

                </div>

                <span class="diet-tag">
                    ${escapeHTML(food.diet)}
                </span>

                



<div class="food-actions">

    <button
        class="details-btn"
        data-action="details"
        data-id="${Number(food.food_id)}">
        VIEW DETAILS
    </button>
    <button
    class="customize-btn"
    data-action="customize"
    data-id="${Number(food.food_id)}">
    ✨ CUSTOMIZE
</button>

    <button
        class="cart-btn"
        data-action="cart"
        data-id="${Number(food.food_id)}">
        🛒 ADD TO CART
    </button>

    <button
        class="wishlist-btn"
        data-action="wishlist"
        data-id="${Number(food.food_id)}">
        ❤️ WISHLIST
    </button>

    <button
        class="order-btn"
        data-action="order"
        data-id="${Number(food.food_id)}">
        ORDER NOW
    </button>

</div>



            </div>

        `;


        foodGrid.appendChild(card);

    });

}


// 8. PREVENT HTML INJECTION FROM DATABASE TEXT

function escapeHTML(value) {

    return String(value ?? "").replace(
        /[&<>"']/g,

        function(character) {

            const entities = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            };

            return entities[character];

        }
    );

}


// 9. SEARCH BUTTON

findFoodBtn.addEventListener("click", function() {

    applyFilters();

    document.getElementById("results").scrollIntoView({
        behavior: "smooth"
    });

});


// 10. LIVE SEARCH

searchInput.addEventListener("input", function() {

    applyFilters();

});


// 11. FILTER EVENT LISTENERS

cuisine?.addEventListener("change", applyFilters);

budget?.addEventListener("change", applyFilters);

diet?.addEventListener("change", applyFilters);

rating?.addEventListener("change", applyFilters);


// 12. SORT EVENT LISTENER

sortSelect?.addEventListener("change", function() {

    currentSort = sortSelect.value;

    if (activeRecommendationMode && recommendedFoods) {
        const sortedFoods = [...recommendedFoods];

        if (currentSort === "price-low") {
            sortedFoods.sort((a, b) => Number(a.price) - Number(b.price));
        }
        else if (currentSort === "price-high") {
            sortedFoods.sort((a, b) => Number(b.price) - Number(a.price));
        }
        else if (currentSort === "rating") {
            sortedFoods.sort((a, b) => Number(b.rating) - Number(a.rating));
        }
        else if (currentSort === "delivery") {
            sortedFoods.sort((a, b) => Number(a.delivery_time) - Number(b.delivery_time));
        }

        displayResults(sortedFoods);
    } else {
        applyFilters();
    }

});


// 13. CATEGORY BUTTONS

const categoryButtons =
    document.querySelectorAll(".category-item");

categoryButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        const selectedCategory =
            button.dataset.cuisine;

        cuisine.value = selectedCategory;


        // Highlight selected category

        categoryButtons.forEach(function(item) {

            item.classList.remove("active");

        });

        button.classList.add("active");

        applyFilters();

        document.getElementById("results").scrollIntoView({
            behavior: "smooth"
        });

    });

});

// =========================================
// FOOD CUSTOMIZATION
// =========================================

let selectedCustomizationFood = null;

// Calculate extra price
function updateExtraPrice() {

    const sizePrice = Number(
        document.getElementById("foodSize").value
    );

    let toppingsPrice = 0;

    document.querySelectorAll(".custom-extra:checked")
        .forEach(function(item) {
            toppingsPrice += Number(item.value);
        });

    const totalExtra = sizePrice + toppingsPrice;

    document.getElementById("extraPrice").textContent =
        totalExtra;
}


// Open customization popup
function openCustomization(foodId) {

    const food = foods.find(item =>
        Number(item.food_id) === Number(foodId)
    );

    if (!food) return;

    selectedCustomizationFood = food;

    document.getElementById("customFoodName").textContent =
        "Customize " + food.name;

    // Reset size
    document.getElementById("foodSize").value = "0";

    // Reset toppings
    document.querySelectorAll(".custom-extra")
        .forEach(function(item) {
            item.checked = false;
        });

    // Reset spice
    document.getElementById("spiceLevel").value = "Mild";

    updateExtraPrice();

    // Show popup
    document.getElementById("customModal").style.display = "flex";
}


// Close customization popup
function closeCustomization() {

    document.getElementById("customModal").style.display = "none";

}


// Update price when options change
document.getElementById("foodSize")
    .addEventListener("change", updateExtraPrice);

document.querySelectorAll(".custom-extra")
    .forEach(function(item) {

        item.addEventListener("change", updateExtraPrice);

    });


// Add customized food to cart
document.getElementById("addCustomizedFood")
    .addEventListener("click", function() {

        if (!selectedCustomizationFood) return;

        const sizeElement = document.getElementById("foodSize");

        const toppings = [];

        document.querySelectorAll(".custom-extra:checked")
            .forEach(function(item) {

                toppings.push({
                    name: item.parentElement.textContent.trim(),
                    price: Number(item.value)
                });

            });

        const extraPrice = Number(
            document.getElementById("extraPrice").textContent
        );

        const customization = {

            size: sizeElement.options[sizeElement.selectedIndex].text,

            toppings: toppings,

            spiceLevel: document.getElementById("spiceLevel").value,

            extraPrice: extraPrice

        };

        let cartItems = JSON.parse(
            localStorage.getItem("nomNomCart")
        ) || [];

        cartItems.push({
date: new Date().toISOString(),
            cartId: Date.now(),

            food_id: selectedCustomizationFood.food_id,

            name: selectedCustomizationFood.name,

            price: Number(selectedCustomizationFood.price) + extraPrice,

            basePrice: Number(selectedCustomizationFood.price),

            quantity: 1,

            delivery_charge: Number(
                selectedCustomizationFood.delivery_charge || 0
            ),

            customization: customization

        });

        localStorage.setItem(
            "nomNomCart",
            JSON.stringify(cartItems)
        );

        closeCustomization();

        alert("Customized food added to cart! 🛒");

    });


// 14. FOOD CARD BUTTON EVENTS

foodGrid.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const foodId = Number(button.dataset.id);
    const action = button.dataset.action;

    const food = foods.find(item =>
        Number(item.food_id) === foodId
    );

    if (!food) return;

    // VIEW DETAILS
    if (action === "details") {
        showDetails(foodId);
    }
// CUSTOMIZE FOOD
else if (action === "customize") {

    openCustomization(foodId);

}
    // ORDER NOW
    else if (action === "order") {
        orderFood(foodId);
    }

    // ADD TO CART
    else if (action === "cart") {

        let cartItems = JSON.parse(
            localStorage.getItem("nomNomCart")
        ) || [];

        const existingItem = cartItems.find(item =>
            Number(item.food_id) === foodId
        );

        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cartItems.push({
                cartId: Date.now(),
                food_id: food.food_id,
                name: food.name,
                price: Number(food.price),
                quantity: 1,
                delivery_charge: Number(food.delivery_charge || 0)
            });
        }

        localStorage.setItem(
            "nomNomCart",
            JSON.stringify(cartItems)
        );

        alert("Food added to cart! 🛒");

    }

    // ADD TO WISHLIST
    else if (action === "wishlist") {

        let wishlistItems = JSON.parse(
            localStorage.getItem("nomNomWishlist")
        ) || [];

        const alreadyExists = wishlistItems.some(item =>
            Number(item.food_id) === foodId
        );

        if (alreadyExists) {
            alert("Already added to your wishlist! ❤️");
            return;
        }

        wishlistItems.push(food);

        localStorage.setItem(
            "nomNomWishlist",
            JSON.stringify(wishlistItems)
        );

        alert("Added to wishlist! ❤️");

    }

});
// =========================================
// FEATURE FOOD CARD BUTTON EVENTS
// =========================================

document.addEventListener("click", function(event) {

    const button = event.target.closest(
        ".feature-card-actions button[data-action]"
    );

    if (!button) return;

    const foodId = Number(button.dataset.id);
    const action = button.dataset.action;

    const food = foods.find(item =>
        Number(item.food_id) === foodId
    );

    if (!food) return;

    // CUSTOMIZE FOOD
    if (action === "customize") {
        openCustomization(foodId);
    }

    // VIEW DETAILS
    else if (action === "details") {
        showDetails(foodId);
    }

    // ORDER NOW
    else if (action === "order") {
        orderFood(foodId);
    }

    // ADD TO CART
    else if (action === "cart") {

        let cartItems = JSON.parse(
            localStorage.getItem("nomNomCart")
        ) || [];

        const existingItem = cartItems.find(item =>
            Number(item.food_id) === foodId &&
            !item.customization
        );

        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cartItems.push({
                cartId: Date.now(),
                food_id: food.food_id,
                name: food.name,
                price: Number(food.price),
                quantity: 1,
                delivery_charge: Number(food.delivery_charge || 0)
            });
        }

        localStorage.setItem(
            "nomNomCart",
            JSON.stringify(cartItems)
        );

        alert("Food added to cart! 🛒");
    }

    // ADD TO WISHLIST
    else if (action === "wishlist") {

        let wishlistItems = JSON.parse(
            localStorage.getItem("nomNomWishlist")
        ) || [];

        const alreadyExists = wishlistItems.some(item =>
            Number(item.food_id) === foodId
        );

        if (alreadyExists) {
            alert("Already added to your wishlist! ❤️");
            return;
        }

        wishlistItems.push(food);

        localStorage.setItem(
            "nomNomWishlist",
            JSON.stringify(wishlistItems)
        );

        alert("Added to wishlist! ❤️");
    }

});

// 15. FOOD DETAILS

function showDetails(foodId) {

    const food = foods.find(function(item) {

        return Number(item.food_id) === Number(foodId);

    });

    if (!food) {
        return;
    }

    document.getElementById("modalFoodName").innerText =
        food.name;

    document.getElementById("modalCuisine").innerText =
        food.cuisine;

    document.getElementById("modalPrice").innerText =
        Number(food.price).toFixed(0);

    document.getElementById("modalDiet").innerText =
        food.diet;

    document.getElementById("modalRating").innerText =
        food.rating;

    document.getElementById("modalRestaurant").innerText =
        food.restaurant;

    document.getElementById("modalDelivery").innerText =
        food.delivery_time + " min • ₹" +
        Number(food.delivery_charge).toFixed(0);


    document.getElementById("foodModal").style.display =
        "flex";

}


// 16. CLOSE MODAL

function closeModal() {

    document.getElementById("foodModal").style.display =
        "none";

}


// Close modal when clicking outside

document.getElementById("foodModal")
    .addEventListener("click", function(event) {

        if (event.target === this) {
            closeModal();
        }

    });


// 17. ORDER NOW

function orderFood(foodId) {

    const food = foods.find(function(item) {

        return Number(item.food_id) === Number(foodId);

    });

    if (!food) {
        return;
    }


    const order = {

        foodId: food.food_id,

        name: food.name,

        restaurant: food.restaurant,

        price: Number(food.price),

        deliveryCharge: Number(food.delivery_charge),

        deliveryTime: food.delivery_time

    };


    localStorage.setItem(
        "nomNomOrder",
        JSON.stringify(order)
    );


    window.location.href = "order.html";

}


// 18. LOAD FOOD WHEN HOMEPAGE OPENS

loadFoods();

// =========================================
// 19. CUSTOMER LOGIN AND REGISTRATION
// =========================================

const authButton = document.getElementById("authButton");
const authModal = document.getElementById("authModal");
const closeAuthModal = document.getElementById("closeAuthModal");

const authForm = document.getElementById("authForm");
const authTitle = document.getElementById("authTitle");
const authSubtitle = document.getElementById("authSubtitle");

const authName = document.getElementById("authName");
const authEmail = document.getElementById("authEmail");
const authPhone = document.getElementById("authPhone");
const authPassword = document.getElementById("authPassword");

const nameGroup = document.getElementById("nameGroup");
const phoneGroup = document.getElementById("phoneGroup");

const authSubmit = document.getElementById("authSubmit");
const authMessage = document.getElementById("authMessage");

const authSwitchText = document.getElementById("authSwitchText");
const authSwitchButton = document.getElementById("authSwitchButton");

let authMode = "login";


// Open login popup

// Open customer account or login popup
authButton.addEventListener("click", function() {

    const savedUser = localStorage.getItem("nomNomUser");

    if (savedUser) {

        const user = JSON.parse(savedUser);

        document.getElementById("accountName").textContent =
            "Name: " + user.full_name;

        document.getElementById("accountEmail").textContent =
            "Email: " + user.email;

        document.getElementById("accountModal").style.display = "flex";

    } else {

        authModal.style.display = "flex";
        authMessage.textContent = "";

    }

});
// Close account popup
document.getElementById("closeAccountModal").addEventListener("click", function() {
    document.getElementById("accountModal").style.display = "none";
});

// Logout customer
document.getElementById("logoutButton").addEventListener("click", function() {

    localStorage.removeItem("nomNomToken");
    localStorage.removeItem("nomNomUser");

    document.getElementById("accountModal").style.display = "none";

    authButton.textContent = "Login / Sign Up";

    alert("You have been logged out successfully!");

});


// Close popup

closeAuthModal.addEventListener("click", function() {
    authModal.style.display = "none";
});

authModal.addEventListener("click", function(event) {
    if (event.target === authModal) {
        authModal.style.display = "none";
    }
});


// Switch between login and registration

function setAuthMode(mode) {

    authMode = mode;
    authForm.reset();
    authMessage.textContent = "";

    if (mode === "register") {

        authTitle.textContent = "Create Your Account";
        authSubtitle.textContent = "Join Nom Nom and discover your favourites.";

        nameGroup.style.display = "block";
        phoneGroup.style.display = "block";

        authName.required = true;
        authPhone.required = true;

        authSubmit.textContent = "CREATE ACCOUNT";

        authSwitchText.textContent = "Already have an account?";
        authSwitchButton.textContent = "Login";

    } else {

        authTitle.textContent = "Welcome Back!";
        authSubtitle.textContent = "Log in to continue your food journey.";

        nameGroup.style.display = "none";
        phoneGroup.style.display = "none";

        authName.required = false;
        authPhone.required = false;

        authSubmit.textContent = "LOGIN";

        authSwitchText.textContent = "Don't have an account?";
        authSwitchButton.textContent = "Sign Up";

    }
}


authSwitchButton.addEventListener("click", function() {

    setAuthMode(
        authMode === "login" ? "register" : "login"
    );

});


// Submit login or registration form

authForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    authMessage.textContent = "Please wait...";
    authSubmit.disabled = true;

    const endpoint =
        authMode === "register" ? "/register" : "/login";

    let requestData;

    if (authMode === "register") {

        requestData = {
            full_name: authName.value.trim(),
            email: authEmail.value.trim(),
            phone: authPhone.value.trim(),
            password: authPassword.value
        };

    } else {

        requestData = {
            email: authEmail.value.trim(),
            password: authPassword.value
        };

    }

    try {

        const response = await fetch(
            `http://localhost:5000${endpoint}`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(requestData)
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Something went wrong.");
        }

        if (authMode === "register") {

            authMessage.textContent =
                "Account created successfully! Please log in.";

            authMessage.style.color = "green";

            const registeredEmail = authEmail.value.trim();

            setAuthMode("login");

            authEmail.value = registeredEmail;

        } else {

            // Save login token and customer information

            localStorage.setItem("nomNomToken", data.token);

            localStorage.setItem(
                "nomNomUser",
                JSON.stringify(data.user)
            );

            authMessage.textContent = "Login successful!";
            authMessage.style.color = "green";

            authButton.textContent = "My Account";

            setTimeout(function() {

                authModal.style.display = "none";
                authForm.reset();

            }, 1000);

        }

    } catch (error) {

        authMessage.textContent = error.message;
        authMessage.style.color = "red";

    } finally {

        authSubmit.disabled = false;

    }

});


// Restore login button when homepage loads

const savedUser = localStorage.getItem("nomNomUser");

if (savedUser) {
    authButton.textContent = "My Account";
}

// =====================================
// NOM NOM - CART POPUP
// =====================================

function openCart() {
    const modal = document.getElementById("cartModal");

    if (!modal) return;

    displayHomepageCart();
    modal.style.display = "flex";
}

function closeCart() {
    const modal = document.getElementById("cartModal");

    if (modal) {
        modal.style.display = "none";
    }
}

function displayHomepageCart() {
    const cartItemsElement = document.getElementById("cartItems");

    if (!cartItemsElement) return;

    const cart = JSON.parse(localStorage.getItem("nomNomCart")) || [];

    cartItemsElement.innerHTML = "";

    let subtotal = 0;
    let delivery = 0;

    if (cart.length === 0) {
        cartItemsElement.innerHTML = "<h3>Your cart is empty!</h3>";
    } else {
        cart.forEach((item, index) => {
            const quantity = Number(item.quantity || 1);

            subtotal += Number(item.price || 0) * quantity;
            delivery += Number(item.deliveryCharge || item.delivery_charge || 0);

            const itemElement = document.createElement("div");
            itemElement.className = "cart-item";

            const name = document.createElement("h3");
            name.textContent = item.name;

            const price = document.createElement("p");
            price.textContent = `Price: ₹${item.price}`;

            const qty = document.createElement("p");
            qty.textContent = `Quantity: ${quantity}`;

            const remove = document.createElement("button");
            remove.textContent = "Remove";
            remove.addEventListener("click", () => {
                const updatedCart =
                    JSON.parse(localStorage.getItem("nomNomCart")) || [];

                updatedCart.splice(index, 1);

                localStorage.setItem("nomNomCart", JSON.stringify(updatedCart));
                displayHomepageCart();
            });
if (item.customization) {

    const customDetails = document.createElement("p");

    customDetails.textContent =
        "Chutney: " + item.customization.chutney +
        " | Spice: " + item.customization.spice +
        " | Cheese: " + item.customization.cheese +
        " | Onion: " + item.customization.onion;

    itemElement.append(name, price, qty, customDetails, remove);

} else {

    itemElement.append(name, price, qty, remove);

}
            
            cartItemsElement.appendChild(itemElement);
        });
    }

    document.getElementById("cartSubtotal").textContent = subtotal.toFixed(2);
    document.getElementById("cartDelivery").textContent = delivery.toFixed(2);
    document.getElementById("cartDiscount").textContent = "0.00";
    document.getElementById("cartTotal").textContent =
        (subtotal + delivery).toFixed(2);
}

// =====================================================
// MOOD DISCOVERY, DISCOVERY HUB & DELIVERY RANKING
// =====================================================

const moodResults = document.getElementById("moodResults");
const discoveryResults = document.getElementById("discoveryResults");
const rankDeliveryBtn = document.getElementById("rankDeliveryBtn");
const deliveryRankingResults = document.getElementById("deliveryRankingResults");

// MOOD BASED FOOD DISCOVERY

const moodKeywords = {
    comfort: [
        "pizza", "pasta", "burger", "noodle", "biryani",
        "rice", "sandwich", "fries", "dal", "makhani",
        "chole", "bhature"
    ],

    spicy: [
        "spicy", "chilli", "chili", "schezwan",
        "pepper", "masala", "hot", "peri peri"
    ],

    healthy: [
        "salad", "grilled", "steamed", "healthy",
        "soup", "fruit", "quinoa"
    ],

    sweet: [
        "sweet", "dessert", "cake", "ice cream",
        "brownie", "chocolate", "pastry",
        "gulab jamun", "rasmalai", "cheesecake"
    ]
};


const foodImages = {
    "paneer tikka": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSNxPb0yJVtWi2nm1c5NrbWA1uOVfrB21uK0fXtQ1GDHw&s=10",

    "butter chicken": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQpx8daqbsJDr--Nmw5xDtqQEsCnD3SfA36xm3-JutAKg&s=10",

    "gulab jamun": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRg2z8LVIFsbDZVl6pSBhqnnRMNcJT_7UwbT2zNF3vS7w&s=10",

    "grilled paneer salad": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSov3cKJD854UJSZVSRSstZhIGus271Hl8wkVQpyggeWQ&s=10",

    "fresh fruit bowl": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTLaeSJPu4AwibYJLIFol9iKUlkRUmLOC-1_fgmvXMd9wS69pnghY1vucY&s=10",

    "spicy chicken tikka": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTCDXZDXKyR7xN1Y25dpKNv4HZHskFjvI6oAFF4XABeUQ&s=10",

    "pepper chicken": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQclWu1CDRDyXVmJh_2xcZGywXdOhspWh6JNECZIjaOlg&s=10",

    "veg biryani": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRQ9hsCts-SApRbK11UnJozGMMmzr0z3EVwNUE0fbVDZg&s=10",

    "chicken biryani": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTAGb4GlhonJ7KfUeJ_xEd2nEx9BJwmtQVeXysB-9weBg&s=10",

    "dal makhani": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTpw7uSocm8OMJjZKEcwdGubqejrQDDEujfRv_VdutwLA&s=10",

    "chole bhature": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSiML600uMcEgtj4gV8HcI_6pciCpadbYZSSGuNIeoSAQ&s=10",

    "punjabi samosa": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRRiXQ4XfB1nyRN8_LmhiHJLpDUjmZ_YeDyg-T-GVaQIA&s=10",

    "margherita pizza": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQsNNYBxMAOIsRqJzkwfkNeK-LWn-7Ca2ckGitWxNhY5A&s=10",

    "white sauce pasta": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRCyo0SUTwjpRQYmh9eXH9N6dElXegR9JRJi6e2rB2tYg&s=10",

    "chocolate brownie": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTN7iQoh7Ez8MjOzZNPjX5F8mk8hcAiXQNtllt4l3evrg&s=10",

    "chocolate lava cake": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRH0BF9joTxB42Vt6pwri3xVdQluKEOkikaZajsWH3Nng&s=10",

    "chocolate cheesecake": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTwv_b3E3qE88THUBKqtjrds7o2WdEZMJmVe4BMlfVQ2Q&s=10",

    "quinoa vegetable bowl": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSPM31K4CEOsMmVcDuVz145I3unaTYPdC2DdD_B-CxAZA&s=10",

    "cheese pizza": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSa1mn92chRjtcPFVqpgQZCzhJ22OniH82M3jMoywN_Dg&s=10",

    "alfredo pasta": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRYc7-xIBuvxDCO8cYO5KTJNYb2FIgkhtpxpuQaFRwdxA&s=10",

    "chinese garlic bread": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSBUkZOUwJkEWa-1o8fb3qnBnCPmi2ESOC8FXxHiexUwg&s=10",

    "veg manchurian": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQuR383Bm3FRCd6Pm7-yRSEh0F2lFUCqDHBgHwMglS6Cw&s=10",

    "chicken noodles": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS9I7GfquMlIr5gNGTqGuJ1-EvJeI0pfL0Cl7AinncWiQ&s=10",

    "vegetable soup": "https://images.unsplash.com/photo-1547592166-23ac45744acd?w=900",

    "vegetable steamed momos": "https://images.unsplash.com/photo-1625220194771-7ebdea0b70b9?w=900",

    "chilli potato": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTnBtDhsx7SUPjGtsVioeqcx3gF7digWYLZmDVd62EH_A&s=10",

    "schezwan noodles": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRySWNcT-4vlxTQA66Cvf9XAe4yjLPjZ3pWePOnzPXBXA&s=10",

    "spicy veg manchurian": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSqq86ahOGTExuo6Jv2towe0l-4s9Z2GS52Eriu9u4EKg&s=10",

    "spicy veg spring rolls": "https://images.unsplash.com/photo-1544025162-d76694265947?w=900",

    "classic burger": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcShXDlga8VNVAC0iicWK4ku0N0M97jKVLL7yGG-Hwro4Q&s=10",

    "chicken burger": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSa3JWd5Wiyro9a5VHZcFCezzF2hOYXyemv_8JSJoOGLQ&s=10",

"chicken momo": "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=900",
    "vanilla icecream": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS_nadGEkN0KwJkOG7Df4n9pHFX73SPoVgQyOzu9UvSzA&s=10",

    "red sauce pasta": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQxMDUmbovhpaoxIdJC4eTGI8f1xypd0HaptzZp-fdwqA&s=10",

    "healthy veg salad": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR3Z1kV3zsHqDaTUmJayccAeyo7AyRBcy4vuG-Ury9jHA&s=10",

    "paneer rice bowl": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSJMKe_52x8PdBex-_1Eb66twLud_NMcQfBbXLqvqIE7w&s=10",

    "classic veg burger": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR8HysQoThOXdB5a5II-oqZbaYwyQ9MdU-t895zx4Yk7A&s=10",

    "grilled chicken salad": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTyiOf-4BjIP9zJWtoTH6F3bIJoHeGBNaglvwlcJgltvg&s=10",

    "peri peri fries": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSNOkWM-pNkznXxUK1W3V4ABGnwwrHgEhLY1hC_nJ9LFQ&s=10",

"vanilla ice cream": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSiSMnxF0wjKFCrleLPshfASbu9-UQfDnZFLoK1YLjHWA&s=10",

"rasmalai": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQq7b2k4DdGbdvGXecTy8MrpruS7EPsej6QoR5iu7K9-A&s=10",

    "farmhouse pizza": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ-Q7a9w-sEbEkDriXGMGPsa_fq_0U6sBbkR96L8GpMPA&s=10"

    
};

//CREATE FOOD CARDS

function featureFoodCard(food) {

    const id = Number(food.food_id);

    const foodName = (food.name || "").trim().toLowerCase();

    const imageUrl = foodImages[foodName] ||
        "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=900";

    return `
        <article class="food-card feature-food-card">

            <div class="food-image">
                <img
                    src="${imageUrl}"
                    alt="${escapeHTML(food.name || 'Food item')}"
                    style="width:100%; height:200px; object-fit:cover; display:block;"
                    onerror="this.onerror=null; this.src='https://images.unsplash.com/photo-1513104890138-7c749659a591?w=900';"
                >
            </div>

           

            <h3>${escapeHTML(food.name || "Food item")}</h3>

            <p>🍴 ${escapeHTML(food.restaurant || "Restaurant")}</p>

            <p>
                ₹${Number(food.price || 0).toFixed(0)}
                · ⭐ ${Number(food.rating || 0).toFixed(1)}
            </p>

            <p>🚚 ${Number(food.delivery_time || 0)} min delivery</p>

            <div class="feature-card-actions">

                <button class="details-btn" type="button"
                    data-action="details" data-id="${id}">
                    VIEW DETAILS
                </button>

                <button class="customize-btn" type="button"
                    data-action="customize" data-id="${id}">
                    ✨ CUSTOMIZE
                </button>

                <button class="cart-btn" type="button"
                    data-action="cart" data-id="${id}">
                    🛒 ADD TO CART
                </button>

                <button class="wishlist-btn" type="button"
                    data-action="wishlist" data-id="${id}">
                    ❤️ WISHLIST
                </button>

                <button class="order-btn" type="button"
                    data-action="order" data-id="${id}">
                    ORDER NOW
                </button>

            </div>
        </article>
    `;
}



// DISPLAY FEATURE RESULTS

function showFeatureFoods(container, heading, list, emptyMessage) {

    if (!container) return;

    if (!Array.isArray(foods) || foods.length === 0) {

        container.innerHTML =
            `<p>Food data is still loading. Please try again.</p>`;

        return;
    }

    if (!list.length) {

        container.innerHTML = `
            <div class="feature-results">
                <h3>${heading}</h3>
                <p>${emptyMessage}</p>
            </div>
        `;

        return;
    }

    container.innerHTML = `
        <div class="feature-results">

            <h3>${heading}</h3>

            <div class="feature-food-grid">
                ${list.map(featureFoodCard).join("")}
            </div>

        </div>
    `;
}

// =====================================================
// MOOD CARD CLICK EVENTS
// =====================================================

document.querySelectorAll(".mood-card").forEach(card => {

    card.addEventListener("click", () => {

        const mood = card.dataset.mood;

        const keywords = moodKeywords[mood] || [];

        document.querySelectorAll(".mood-card").forEach(item => {
            item.classList.toggle("active", item === card);
        });

        const matches = foods.filter(food => {

            const details = `
                ${food.name || ""}
                ${food.category || ""}
                ${food.cuisine || ""}
            `.toLowerCase();

            return keywords.some(keyword =>
                details.includes(keyword)
            );

        });

        showFeatureFoods(
            moodResults,
            card.querySelector("h3").textContent,
            matches,
            "No matching dishes found. Try another mood."
        );

    });

});

// =====================================================
// DISCOVERY HUB CLICK EVENTS
// =====================================================

if (discoveryResults) {

    document.querySelectorAll(".discovery-card").forEach(card => {

        card.addEventListener("click", () => {

            const feature = card.dataset.feature;

            const available = foods.filter(food =>
                food.available === undefined ||
                Number(food.available) === 1
            );

            let list = [];
            let heading = "";

            const totalPrice = food =>
                Number(food.price || 0) +
                Number(food.delivery_charge || 0);

            switch (feature) {

                // SURPRISE ME

                case "surprise":

                    heading = "🎲 Your Surprise Pick";

                    if (available.length) {

                        list = [
                            available[
                                Math.floor(Math.random() * available.length)
                            ]
                        ];

                    }

                    break;

                // SMART SAVER

                case "saver":

                    heading = "💰 Best Value Picks";

                    list = [...available]
                        .sort((a, b) =>
                            totalPrice(a) - totalPrice(b)
                        )
                        .slice(0, 6);

                    break;

                // YOUR PREFERENCES

                case "preferences": {

                    heading = "❤️ Picks Based on Your Preferences";

                    const selectedCuisine = cuisine?.value || "all";
                    const selectedDiet = diet?.value || "all";

                    const maxBudget =
                        budget?.value && budget.value !== "all"
                            ? Number(budget.value)
                            : Infinity;

                    list = available.filter(food => {

                        const foodCuisine =
                            String(food.cuisine || "").toLowerCase();

                        const foodDiet =
                            String(food.diet || "")
                                .toLowerCase()
                                .replace(/\s+/g, "-");

                        return (
                            (selectedCuisine === "all" ||
                             foodCuisine.includes(
                                selectedCuisine.replace("-", " ")
                             )) &&

                            (selectedDiet === "all" ||
                             foodDiet === selectedDiet) &&

                            totalPrice(food) <= maxBudget
                        );

                    }).slice(0, 6);

                    break;
                }

                // POPULAR FOOD

                case "popular":

                    heading = "🔥 Popular Food";

                    list = [...available]
                        .sort((a, b) =>
                            Number(b.rating || 0) -
                            Number(a.rating || 0)
                        )
                        .slice(0, 6);

                    break;

                // SIMILAR ITEMS

                case "similar": {

                    heading = "🍜 Similar Dishes";

                    const reference = available[0];

                    if (reference) {

                        list = available.filter(food =>
                            Number(food.food_id) !==
                                Number(reference.food_id) &&

                            String(food.cuisine || "").toLowerCase() ===
                                String(reference.cuisine || "").toLowerCase()
                        ).slice(0, 6);

                        if (!list.length) {

                            list = available
                                .filter(food =>
                                    Number(food.food_id) !==
                                    Number(reference.food_id)
                                )
                                .slice(0, 6);

                        }

                        heading = `🍜 Dishes Similar to ${reference.name}`;

                    }

                    break;
                }

                // HIDDEN GEMS

                case "gems":

                    heading = "💎 Hidden Gems";

                    list = [...available]
                        .filter(food => Number(food.rating || 0) > 0)
                        .sort((a, b) =>
                            Number(a.rating || 0) -
                            Number(b.rating || 0)
                        )
                        .slice(0, 6);

                    break;

            }

            showFeatureFoods(
                discoveryResults,
                heading,
                list,
                "No matching food items available right now."
            );

            discoveryResults.scrollIntoView({
                behavior: "smooth",
                block: "nearest"
            });

        });

    });

}

// =====================================================
// BUTTONS INSIDE MOOD AND DISCOVERY RESULTS
// =====================================================

[moodResults, discoveryResults]
    .filter(Boolean)
    .forEach(container => {

        container.addEventListener("click", event => {

            const button = event.target.closest("button[data-action]");

            if (!button) return;

            const id = Number(button.dataset.id);

            if (button.dataset.action === "details") {
                showDetails(id);
            }

            if (button.dataset.action === "order") {
                orderFood(id);
            }

        });

    });

// =====================================================
// DELIVERY PARTNER RANKING
// =====================================================

if (rankDeliveryBtn && deliveryRankingResults) {

    rankDeliveryBtn.addEventListener("click", () => {

        const partners = [

            {
                partner_id: 1,
                distance: 2,
                eta: 15,
                workload: 1,
                available: true
            },

            {
                partner_id: 2,
                distance: 4,
                eta: 20,
                workload: 2,
                available: true
            },

            {
                partner_id: 3,
                distance: 3,
                eta: 18,
                workload: 4,
                available: true
            },

            {
                partner_id: 4,
                distance: 1,
                eta: 10,
                workload: 0,
                available: false
            }

        ];

        rankDeliveryBtn.disabled = true;
        rankDeliveryBtn.textContent = "RANKING PARTNERS...";

        const ranked = partners

            .filter(partner => partner.available)

            .map(partner => ({

                ...partner,

                score: Math.max(
                    0,
                    100 -
                    partner.distance * 8 -
                    partner.eta * 1.5 -
                    partner.workload * 5
                )

            }))

            .sort((a, b) => b.score - a.score);

        deliveryRankingResults.innerHTML = `

            <p class="delivery-demo-note">
                Demo ranking using sample partner data.
            </p>

            <div class="delivery-partner-grid">

                ${ranked.map((partner, index) => `

                    <article class="delivery-partner-card">

                        <span class="partner-rank">
                            RANK ${index + 1}
                        </span>

                        <h3>
                            🚴 Delivery Partner #${partner.partner_id}
                        </h3>

                        <p>
                            📍 Distance: ${partner.distance} km
                        </p>

                        <p>
                            ⏱ Estimated arrival: ${partner.eta} min
                        </p>

                        <p>
                            📦 Current workload: ${partner.workload}
                        </p>

                        <strong class="partner-score">
                            Score: ${partner.score.toFixed(1)}/100
                        </strong>

                    </article>

                `).join("")}

            </div>
        `;

        rankDeliveryBtn.disabled = false;
        rankDeliveryBtn.textContent = "RANK DELIVERY PARTNERS";

    });

}
// =========================================
// NOM NOM ANALYTICS
// =========================================


// GET CART DATA

function getAnalyticsCart() {

    return JSON.parse(
        localStorage.getItem("nomNomCart")
    ) || [];

}


// WEEKLY SPENDING DATA

function getWeeklySpending() {

    const cartItems = getAnalyticsCart();

    const days = [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday"
    ];

    const spending = [0, 0, 0, 0, 0, 0, 0];

    cartItems.forEach(function(item) {

        if (!item.date) return;

        const date = new Date(item.date);

        const day = date.getDay();

        spending[day] +=
            Number(item.price) * Number(item.quantity || 1);

    });

    return {
        labels: days,
        values: spending
    };

}


// FOOD CATEGORY DATA

function getCategoryData() {

    const cartItems = getAnalyticsCart();

    const categories = {};

    cartItems.forEach(function(item) {

        const food = foods.find(function(foodItem) {

            return Number(foodItem.food_id) ===
                   Number(item.food_id);

        });

        if (!food) return;

        const category = food.category || "Other";

        categories[category] =
            (categories[category] || 0) +
            Number(item.quantity || 1);

    });

    return {
        labels: Object.keys(categories),
        values: Object.values(categories)
    };

}


// CREATE WEEKLY SPENDING GRAPH

function createSpendingChart() {

    const canvas = document.getElementById("spendingChart");

    if (!canvas || typeof Chart === "undefined") return;

    const data = getWeeklySpending();

    if (window.spendingChartInstance) {
        window.spendingChartInstance.destroy();
    }

    window.spendingChartInstance = new Chart(canvas, {

        type: "bar",

        data: {

            labels: data.labels,

            datasets: [{

                label: "Food Spending (₹)",

                data: data.values,

                backgroundColor: "#ff914d",

                borderRadius: 8

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: true,

            scales: {

                y: {
                    beginAtZero: true
                }

            }

        }

    });

}


// CREATE CATEGORY GRAPH

function createCategoryChart() {

    const canvas = document.getElementById("categoryChart");

    if (!canvas || typeof Chart === "undefined") return;

    const data = getCategoryData();

    if (window.categoryChartInstance) {
        window.categoryChartInstance.destroy();
    }

    window.categoryChartInstance = new Chart(canvas, {

        type: "doughnut",

        data: {

            labels: data.labels,

            datasets: [{

                label: "Food Categories",

                data: data.values,

                backgroundColor: [
                    "#ff914d",
                    "#ffcc66",
                    "#6fcf97",
                    "#56ccf2",
                    "#bb6bd9",
                    "#eb5757"
                ]

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: true,

            plugins: {

                legend: {
                    position: "bottom"
                }

            }

        }

    });

}


// LOAD BOTH GRAPHS

function loadNomNomAnalytics() {

    createSpendingChart();

    createCategoryChart();

}
document.addEventListener("DOMContentLoaded", function() {

    loadNomNomAnalytics();

});