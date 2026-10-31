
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
            "http://localhost:3000/foods"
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


// 5. APPLY ALL FILTERS

function applyFilters() {

    const searchValue = searchInput.value
        .toLowerCase()
        .trim();

    const cuisineValue = cuisine.value;

    const budgetValue =
        budget.value === "all"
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

        const matchesBudget =
            Number(food.price) <= budgetValue;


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

    count.textContent =
        `Showing ${results.length} of ${foods.length} food items`;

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

        const imageContent = food.image
            ? `
                <img
                    src="${escapeHTML(food.image)}"
                    alt="${escapeHTML(food.name)}"
                    onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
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

                <span class="food-cuisine">
                    ${escapeHTML(food.cuisine)}
                </span>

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

cuisine.addEventListener("change", applyFilters);

budget.addEventListener("change", applyFilters);

diet.addEventListener("change", applyFilters);

rating.addEventListener("change", applyFilters);


// 12. SORT EVENT LISTENER

sortSelect.addEventListener("change", function() {

    currentSort = sortSelect.value;

    applyFilters();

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


// 14. FOOD CARD BUTTON EVENTS

foodGrid.addEventListener("click", function(event) {

    const button = event.target.closest("button");

    if (!button) {
        return;
    }

    const foodId = Number(button.dataset.id);

    const action = button.dataset.action;

    if (action === "details") {

        showDetails(foodId);

    }

    else if (action === "order") {

        orderFood(foodId);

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
