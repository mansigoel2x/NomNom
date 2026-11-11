
/* =========================================
   NOM NOM - FOOD DISCOVERY SYSTEM
========================================= */

// 1. GET HTML ELEMENTS

const findFoodBtn = document.getElementById("findFoodBtn");
const searchInput = document.getElementById("searchInput");
const cuisine = document.querySelector('.discovery-section #cuisine');
const budget = document.querySelector('.discovery-section #budget');
const diet = document.querySelector('.discovery-section #diet');

const rating = document.querySelector('.discovery-section #rating');

const resultContainer = document.getElementById("results");

// 2. FOOD DATA

let foods = [];
let currentSort = "default";

// 3. INITIALIZE FOOD GRID AND SORTING

 const foodGrid = document.createElement("div");
foodGrid.className = "food-grid";
const discoveryResults = document.getElementById("discoveryResults");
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

        applyFilters();
} catch (error) {
        console.error("Error loading foods:", error);
    }
}
// APPLY FILTERS
function applyFilters() {

    const searchValue = document.getElementById("searchInput").value.toLowerCase();
    const cuisineValue = document.getElementById("discoveryCuisine").value;
const budgetValue = document.getElementById("discoveryBudget").value;
    const dietValue = document.getElementById("discoveryDiet").value;
    const ratingValue = Number(document.getElementById("rating").value);

    let filteredFoods = foods.filter(function(food) {

        const foodName = (food.name || "").toLowerCase();
        const foodCuisine = (food.cuisine || "").toLowerCase();
        const foodDiet = (food.diet || "").toLowerCase();
 // SEARCH
        const matchesSearch =
            foodName.includes(searchValue);

        // Cuisine filter

        const selectedCuisine =
            cuisineValue.replace("-", " ");

        const matchesCuisine =
            cuisineValue === "all" ||
            foodCuisine.includes(selectedCuisine);


        // Budget filter
const matchesBudget =
    budgetValue === "all" ||
    Number(food.price) <= Number(budgetValue);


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
// GET FOOD TAGS FROM DATABASE
const foodTags = Array.isArray(food.tags)
    ? food.tags
    : [];

const tagsHTML = foodTags.map(function(tag) {
    return `
        <span class="food-tag">
            ${escapeHTML(String(tag).replace(/-/g, " "))}
        </span>
    `;
}).join("");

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
                <div class="food-tags">
    ${tagsHTML}
</div>
                <div class="food-actions">

                    <button
                        class="details-btn"
                        data-action="details"
                        data-id="${Number(food.food_id)}">
                        VIEW DETAILS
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
                        class="customize-btn"
                        data-action="customize"
                        data-id="${Number(food.food_id)}">
                        🍕 CUSTOMIZE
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

function handleFoodCardClick(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const foodId = Number(button.dataset.id);

    const action = button.dataset.action;

    if (action === "details") {

        showDetails(foodId);

    }

    else if (action === "order") {

        orderFood(foodId);

    }

}

// Food grid buttons
if (foodGrid) {
    foodGrid.addEventListener("click", handleFoodCardClick);
}


// Discovery results buttons
if (discoveryResults) {
    discoveryResults.addEventListener("click", handleFoodCardClick);
}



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


// 19. ADD TO WISHLIST
function addToWishlist(food) {

    let wishlist = JSON.parse(
        localStorage.getItem("nomNomWishlist")
    ) || [];

    // Check if food already exists
    let alreadyExists = wishlist.some(
        item => item.id === food.id
    );

    if (alreadyExists) {

        alert("Food already exists in Wishlist!");

        return;
    }

    wishlist.push(food);

    localStorage.setItem(
        "nomNomWishlist",
        JSON.stringify(wishlist)
    );

    alert("Food added to Wishlist ❤️");
}

const API = "http://localhost:3000";
// FOOD CARD BUTTON EVENTS

foodGrid.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const action = button.dataset.action;

    const foodId = Number(button.dataset.id);

    const food = foods.find(
        item => Number(item.food_id) === foodId
    );

    if (!food) return;


    // ADD TO CART
    if (action === "cart") {

        const cartItem = {
            cartId: Date.now(),
            food_id: food.food_id,
            name: food.name,
            price: Number(food.price),
            quantity: 1,
            delivery_charge: Number(food.delivery_charge || 0)
        };

        cart.push(cartItem);

        saveCart();

        alert("Food added to Cart! 🛒");
    }


    // WISHLIST
    else if (action === "wishlist") {

        addToWishlist(food);

    }


    // CUSTOMIZE
    else if (action === "customize") {

        openCustomization(food.food_id);

    }

});
// Today's Special
async function loadSpecials() {
    const response = await fetch(`${API}/specials`);
    const foods = await response.json();

    console.log("Today's Special:", foods);
}

// Food Customization
async function loadCustomization() {
    const response = await fetch(`${API}/customization`);
    const options = await response.json();

    console.log("Customization:", options);
}

// Coupon
async function applyMyCoupon(code, subtotal, delivery) {
    const response = await fetch(`${API}/apply-coupon`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            code,
            subtotal,
            delivery
        })
    });

    const result = await response.json();

    console.log(result);
}

loadSpecials();
loadCustomization();

// =================================
// NOM NOM - NEW FEATURES
// =================================

let cart = JSON.parse(localStorage.getItem("nomNomCart")) || [];
let wishlist = JSON.parse(localStorage.getItem("nomNomWishlist")) || [];
let selectedFood = null;
let couponDiscount = 0;

// SAVE CART
function saveCart() {
    localStorage.setItem("nomNomCart", JSON.stringify(cart));
    updateCart();
}

// TODAY'S SPECIAL
async function displaySpecials() {
    const container = document.getElementById("specialFoodGrid");

    try {
        const response = await fetch("http://localhost:3000/specials");

        if (!response.ok) throw new Error("Could not load specials");

        const specials = await response.json();

        container.innerHTML = "";

        specials.forEach(item => {
            const food = foods.find(f =>
                Number(f.food_id) === Number(item.food_id)
            );

            if (!food) return;

            const card = document.createElement("div");
            card.className = "food-card";

// GET FOOD TAGS FROM DATABASE
const foodTags = Array.isArray(food.tags)
    ? food.tags
    : [];

const tagsHTML = foodTags.map(function(tag) {
    return `
        <span class="food-tag">
            ${escapeHTML(tag.replace(/-/g, " "))}
        </span>
    `;
}).join("");

            const image = document.createElement("img");
            image.src = food.image;
            image.alt = food.name;
            image.onerror = () => {
                image.src = "https://placehold.co/400x250?text=Food";
            };

            const title = document.createElement("h3");
            title.textContent = food.name;

            const price = document.createElement("p");
            price.textContent = `₹${food.price}`;

            const badge = document.createElement("span");
            badge.className = "special-badge";
            badge.textContent = "TODAY'S SPECIAL";

            const button = document.createElement("button");
            button.textContent = "Customize";
            button.onclick = () => openCustomization(food.food_id);

            card.append(badge, image, title, price, button);
            container.appendChild(card);
        });

        if (!container.children.length) {
            container.textContent = "No special offers available today.";
        }

    } catch (error) {
        container.textContent = "Today's specials could not be loaded.";
        console.error(error);
    }
}

// OPEN CUSTOMIZATION
function openCustomization(foodId) {
    selectedFood = foods.find(f =>
        Number(f.food_id) === Number(foodId)
    );

    if (!selectedFood) return;

    document.getElementById("customFoodName").textContent =
        selectedFood.name;

    document.getElementById("customModal").style.display = "flex";

    document.getElementById("foodSize").value = "0";

    document.querySelectorAll(".custom-extra").forEach(item => {
        item.checked = false;
    });

    document.getElementById("spiceLevel").value = "Mild";

    calculateExtra();
}

function closeCustomization() {
    document.getElementById("customModal").style.display = "none";
}

// CALCULATE EXTRA PRICE
function calculateExtra() {
    let total = Number(document.getElementById("foodSize").value);

    document.querySelectorAll(".custom-extra:checked").forEach(item => {
        total += Number(item.value);
    });

    document.getElementById("extraPrice").textContent = total;
}

document.getElementById("foodSize").addEventListener("change", calculateExtra);

document.querySelectorAll(".custom-extra").forEach(item => {
    item.addEventListener("change", calculateExtra);
});

// ADD CUSTOMIZED FOOD TO CART
document.getElementById("addCustomizedFood").addEventListener("click", () => {
    if (!selectedFood) return;

    let extra = Number(document.getElementById("extraPrice").textContent);

    let toppings = [];

    document.querySelectorAll(".custom-extra:checked").forEach(item => {
        toppings.push(item.parentElement.textContent.trim());
    });

    const item = {
        cartId: Date.now(),
        food_id: selectedFood.food_id,
        name: selectedFood.name,
        price: Number(selectedFood.price) + extra,
        quantity: 1,
        delivery_charge: Number(selectedFood.delivery_charge || 0),
        size: document.getElementById("foodSize").selectedOptions[0].text,
        spice: document.getElementById("spiceLevel").value,
        toppings
    };

    cart.push(item);
    saveCart();
    closeCustomization();

    alert("Food added to cart!");
});

// UPDATE CART
function updateCart() {
    const container = document.getElementById("cartItems");
    if (!container) return;

    container.innerHTML = "";

    let subtotal = 0;
    let delivery = 0;

    cart.forEach(item => {
        subtotal += item.price * item.quantity;
        delivery += item.delivery_charge;

        const div = document.createElement("div");
        div.className = "cart-item";

        const details = document.createElement("div");
        const name = document.createElement("strong");
        name.textContent = item.name;

        const price = document.createElement("p");
        price.textContent = `₹${item.price} × ${item.quantity}`;

        details.append(name, price);

        const controls = document.createElement("div");
        controls.className = "quantity-controls";

        const minus = document.createElement("button");
        minus.textContent = "−";
        minus.onclick = () => changeQuantity(item.cartId, -1);

        const count = document.createElement("span");
        count.textContent = ` ${item.quantity} `;

        const plus = document.createElement("button");
        plus.textContent = "+";
        plus.onclick = () => changeQuantity(item.cartId, 1);

        controls.append(minus, count, plus);
        div.append(details, controls);
        container.appendChild(div);
    });

    const discount = Math.min(couponDiscount, subtotal + delivery);

    document.getElementById("cartSubtotal").textContent = subtotal;
    document.getElementById("cartDelivery").textContent = delivery;
    document.getElementById("cartDiscount").textContent = discount;
    document.getElementById("cartTotal").textContent =
        subtotal + delivery - discount;

    document.getElementById("cartCount").textContent =
        cart.reduce((sum, item) => sum + item.quantity, 0);
}

// CHANGE QUANTITY
function changeQuantity(cartId, amount) {
    const item = cart.find(i => i.cartId === cartId);

    if (!item) return;

    item.quantity += amount;

    if (item.quantity <= 0) {
        cart = cart.filter(i => i.cartId !== cartId);
    }

    saveCart();
}

// OPEN CART
function openCart() {
    updateCart();
    document.getElementById("cartModal").style.display = "flex";
}

function closeCart() {
    document.getElementById("cartModal").style.display = "none";
}

// APPLY COUPON
async function applyCouponUI() {
    const code = document.getElementById("couponCode").value.trim();
    const message = document.getElementById("couponMessage");

    const subtotal = cart.reduce(
        (sum, item) => sum + item.price * item.quantity, 0
    );

    const delivery = cart.reduce(
        (sum, item) => sum + item.delivery_charge, 0
    );

    try {
        const response = await fetch("http://localhost:3000/apply-coupon", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ code, subtotal, delivery })
        });

        const result = await response.json();

        if (!response.ok || result.success === false) {
            couponDiscount = 0;
            message.textContent = result.message || "Invalid coupon.";
        } else {
            couponDiscount = Number(
                result.discount ?? result.discountAmount ?? 0
            );

            message.textContent = result.message || "Coupon applied!";
        }

        updateCart();

    } catch (error) {
        message.textContent = "Could not apply coupon. Check your server.";
        console.error(error);
    }
}

// WISHLIST
function addToWishlist(food) {
    if (wishlist.some(item =>
        Number(item.food_id) === Number(food.food_id)
    )) {
        alert("Already in your wishlist!");
        return;
    }

    wishlist.push(food);

    localStorage.setItem("nomNomWishlist", JSON.stringify(wishlist));

    alert("Added to wishlist!");
}

// CLOSE MODALS ON BACKGROUND CLICK
document.getElementById("customModal").addEventListener("click", event => {
    if (event.target.id === "customModal") closeCustomization();
});

document.getElementById("cartModal").addEventListener("click", event => {
    if (event.target.id === "cartModal") closeCart();
});

// INITIALIZE
updateCart();

// OPEN CUSTOMIZATION
function openCustomization(foodId) {

    selectedFood = foods.find(function(item) {
        return Number(item.food_id) === Number(foodId);
    });

    if (!selectedFood) {
        alert("Food not found!");
        return;
    }

    document.getElementById("customFoodName").textContent =
        selectedFood.name;

    document.getElementById("customModal").style.display = "flex";

    document.getElementById("foodSize").value = "0";

    document.querySelectorAll(".custom-extra").forEach(function(item) {
        item.checked = false;
    });

    document.getElementById("spiceLevel").value = "Mild";

    calculateExtra();
}


// CLOSE CUSTOMIZATION
function closeCustomization() {

    document.getElementById("customModal").style.display = "none";

}


// CALCULATE EXTRA PRICE
function calculateExtra() {

    let total = Number(
        document.getElementById("foodSize").value
    );

    document.querySelectorAll(".custom-extra:checked").forEach(function(item) {
        total += Number(item.value);
    });

    document.getElementById("extraPrice").textContent = total;

}


// SIZE CHANGE
document.getElementById("foodSize").addEventListener(
    "change",
    calculateExtra
);


// TOPPING CHANGE
document.querySelectorAll(".custom-extra").forEach(function(item) {

    item.addEventListener("change", calculateExtra);

});


// ADD CUSTOMIZED FOOD TO CART
document.getElementById("addCustomizedFood").addEventListener(
    "click",
    function() {

        if (!selectedFood) return;

        const extra = Number(
            document.getElementById("extraPrice").textContent
        );

        const toppings = [];

        document.querySelectorAll(".custom-extra:checked").forEach(function(item) {
            toppings.push(item.parentElement.textContent.trim());
        });

        const cartItem = {

            cartId: Date.now(),

            food_id: selectedFood.food_id,

            name: selectedFood.name,

            price: Number(selectedFood.price) + extra,

            quantity: 1,

            delivery_charge: Number(selectedFood.delivery_charge || 0),

            size: document.getElementById("foodSize").selectedOptions[0].text,

            spice: document.getElementById("spiceLevel").value,

            toppings: toppings

        };

        cart.push(cartItem);

        saveCart();

        closeCustomization();

        alert("Customized food added to cart! 🛒");

    }
);
// =====================================
// SMART RECOMMENDATIONS - C++ ENGINE
// =====================================

const recommendBtn = document.getElementById("recommendBtn");
const recommendationResults = document.getElementById("recommendationResults");

recommendBtn.addEventListener("click", async function () {
console.log("SMART BUTTON CLICKED");
const selectedBudget = document.getElementById("recommendBudget").value;
const selectedCuisine = document.getElementById("recommendCuisine").value;
console.log(
    "DROPDOWN VALUE:",
    document.getElementById("recommendCuisine").value
);
const selectedDiet = document.getElementById("recommendDiet").value;

    recommendBtn.disabled = true;
    recommendBtn.textContent = "Finding recommendations...";

    recommendationResults.innerHTML = "<p>Loading...</p>";

    try {

        const response = await fetch("http://localhost:3000/api/recommend", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                budget: selectedBudget === "all"
    ? 0
    : Number(selectedBudget),
               cuisine: selectedCuisine === "all"
    ? ""
    : selectedCuisine === "fast-food"
        ? "Fast Food"
        : selectedCuisine.charAt(0).toUpperCase() + selectedCuisine.slice(1),

diet: selectedDiet === "all"
    ? ""
    : selectedDiet === "non-vegetarian"
        ? "Non-Vegetarian"
        : selectedDiet.charAt(0).toUpperCase() + selectedDiet.slice(1)
            })
        });

        if (!response.ok) {
            throw new Error("Recommendation request failed");
        }

        const recommendations = await response.json();
console.log("API RESPONSE:", recommendations);
console.log("IS ARRAY:", Array.isArray(recommendations));
console.log("RECOMMENDATION COUNT:", recommendations.length);
console.log("FIRST ITEM:", recommendations[0]);



console.log("SELECTED CUISINE:", selectedCuisine);
console.log(
    "RETURNED CUISINES:",
    [...new Set(recommendations.map(food => food.cuisine))]
);
console.log("IS ARRAY:", Array.isArray(recommendations));
        recommendationResults.innerHTML = "";

        if (!recommendations.length) {
            recommendationResults.textContent =
                "No recommendations found. Try different preferences.";
            return;
        }

        recommendations.forEach(food => {

            const card = document.createElement("div");
            card.className = "food-card";

            card.innerHTML = `
                <h3>${escapeHTML(food.name)}</h3>
                <p>Restaurant: ${escapeHTML(food.restaurant)}</p>
                <p>Price: ₹${Number(food.price)}</p>
                <p>Delivery: ₹${Number(food.delivery_charge)}</p>
                <p>Total: ₹${Number(food.total_cost)}</p>
                <p>Recommendation Score: ${Number(food.score)}</p>
            `;

            recommendationResults.appendChild(card);

        });

    } catch (error) {

        console.error(error);
        recommendationResults.textContent =
            "Could not load recommendations. Check your server.";

    } finally {

        recommendBtn.disabled = false;
        recommendBtn.textContent = "GET SMART RECOMMENDATIONS";

    }

});

// =====================================
// DELIVERY PARTNER RANKING
// =====================================

const rankDeliveryBtn = document.getElementById("rankDeliveryBtn");
const deliveryRankingResults = document.getElementById("deliveryRankingResults");

rankDeliveryBtn.addEventListener("click", async function () {

    rankDeliveryBtn.disabled = true;
    rankDeliveryBtn.textContent = "Ranking Partners...";

    deliveryRankingResults.innerHTML = "<p>Finding best delivery partners...</p>";

    // SAMPLE DATA FOR UI TESTING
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

    try {

        const response = await fetch(
            "http://localhost:3000/api/rank-delivery",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ partners })
            }
        );

        if (!response.ok) {
            throw new Error("Delivery ranking request failed");
        }

        const rankedPartners = await response.json();

        deliveryRankingResults.innerHTML = "";

        if (!rankedPartners.length) {
            deliveryRankingResults.textContent =
                "No eligible delivery partners found.";
            return;
        }

        rankedPartners.forEach((partner, index) => {

            const card = document.createElement("div");
            card.className = "delivery-partner-card";

            card.innerHTML = `
                <span class="partner-rank">
                    Rank ${index + 1}
                </span>

                <h3>🚴 Delivery Partner #${Number(partner.partner_id)}</h3>

                <div class="delivery-partner-details">

                    <p>📍 Distance: ${Number(partner.distance)} km</p>

                    <p>⏱ ETA: ${Number(partner.eta)} min</p>

                    <p>📦 Workload: ${Number(partner.workload)}</p>

                </div>

                <p class="partner-score">
                    Ranking Score: ${Number(partner.score)}
                </p>
            `;

            deliveryRankingResults.appendChild(card);

        });

    } catch (error) {

        console.error("Delivery ranking error:", error);

        deliveryRankingResults.textContent =
            "Could not rank delivery partners. Check your server.";

    } finally {

        rankDeliveryBtn.disabled = false;
        rankDeliveryBtn.textContent = "RANK DELIVERY PARTNERS";

    }

});

// =====================================
// MOOD BASED FOOD DISCOVERY
// =====================================

const moodButtons = document.querySelectorAll(".mood-card");
const moodResults = document.getElementById("moodResults");

const moodKeywords = {
     comfort: [
        "pizza", "pasta", "burger", "noodles",
        "biryani", "rice", "sandwich", "fries",
        "dal", "makhani", "chole", "bhature"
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

moodButtons.forEach(button => {

    button.addEventListener("click", async function () {

        const selectedMood = this.dataset.mood;

        moodButtons.forEach(btn => btn.classList.remove("active"));
        this.classList.add("active");

        moodResults.innerHTML = "<p>Finding your mood matches...</p>";

        try {

            const response = await fetch("http://localhost:3000/foods");

            if (!response.ok) {
                throw new Error("Could not fetch foods");
            }

            const foods = await response.json();

            const keywords = moodKeywords[selectedMood];

            const filteredFoods = foods.filter(food => {

                const foodDetails = [
                    food.name,
                    food.category,
                    food.cuisine
                ].join(" ").toLowerCase();

                return keywords.some(keyword =>
                    foodDetails.includes(keyword)
                );

            });

            moodResults.innerHTML = "";

            if (filteredFoods.length === 0) {
                moodResults.innerHTML =
                    "<p>No matching food found for this mood. Try another mood!</p>";
                return;
            }

            const foodGrid = document.createElement("div");
            foodGrid.className = "food-grid";

            filteredFoods.forEach(food => {

 const card = document.createElement("article");
    card.className = "food-card";

    card.innerHTML = `
        <div class="food-image">
            ${food.image
                ? `<img src="${escapeHTML(food.image)}"
                    alt="${escapeHTML(food.name)}">`
                : `<div class="food-fallback">🍽️</div>`
            }
            <span class="food-rating">
                ⭐ ${escapeHTML(food.rating || "New")}
            </span>
        </div>

        <div class="food-card-content">

            <span class="food-cuisine">
                ${escapeHTML(food.cuisine || "")}
            </span>

            <h3>${escapeHTML(food.name)}</h3>

            <p class="restaurant-name">
                🍴 ${escapeHTML(food.restaurant || "")}
            </p>

            <div class="food-info">
                <strong>₹${Number(food.price).toFixed(0)}</strong>
                <span>⭐ ${escapeHTML(food.rating || "New")}</span>
            </div>

            <div class="food-actions">

                <button class="cart-btn"
                    data-action="cart"
                    data-id="${Number(food.food_id)}">
                    🛒 ADD TO CART
                </button>

                <button class="wishlist-btn"
                    data-action="wishlist"
                    data-id="${Number(food.food_id)}">
                    ❤️ WISHLIST
                </button>

                <button class="customize-btn"
                    data-action="customize"
                    data-id="${Number(food.food_id)}">
                    🍕 CUSTOMIZE
                </button>

            </div>
        </div>
    `;

    foodGrid.appendChild(card);

});
            moodResults.appendChild(foodGrid);

        } catch (error) {

            console.error("Mood Discovery Error:", error);

            moodResults.innerHTML =
                "<p>Unable to load food. Please check your server.</p>";

        }

    });

});

// MOOD FOOD CARD BUTTON EVENTS

moodResults.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const action = button.dataset.action;
    const foodId = Number(button.dataset.id);

    const food = foods.find(
        item => Number(item.food_id) === foodId
    );

    if (!food) {
        alert("Food not found!");
        return;
    }

    if (action === "cart") {

        const cartItem = {
            cartId: Date.now(),
            food_id: food.food_id,
            name: food.name,
            price: Number(food.price),
            quantity: 1,
            delivery_charge: Number(food.delivery_charge || 0)
        };

        cart.push(cartItem);
        saveCart();

        alert("Food added to Cart! 🛒");

    }

    else if (action === "wishlist") {

        addToWishlist(food);

    }

    else if (action === "customize") {

        openCustomization(food.food_id);

    }

});
// =================================
// DISCOVERY HUB - SURPRISE ME
// =================================

const discoveryGrid = document.querySelector(".discovery-grid");

discoveryGrid.addEventListener("click", function(event) {

    const card = event.target.closest(".discovery-card");

    if (!card) return;

    const feature = card.dataset.feature;

    if (feature === "surprise") {

        // Select available food items
        const availableFoods = foods.filter(food =>
            food.available == 1
        );

        if (availableFoods.length === 0) {
            discoveryResults.textContent =
                "No available food items found.";
            return;
        }

        // Pick one random food
        const randomIndex = Math.floor(
            Math.random() * availableFoods.length
        );

        const selectedFood = availableFoods[randomIndex];

        // Display the result
        discoveryResults.innerHTML = `
            <div class="food-card surprise-result">
                <h3>🎉 Your Surprise Pick!</h3>
                <h2>${escapeHTML(selectedFood.name)}</h2>
                <p>🍴 ${escapeHTML(selectedFood.restaurant)}</p>
                <p>💰 ₹${Number(selectedFood.price).toFixed(0)}</p>
                <p>⭐ ${escapeHTML(selectedFood.rating)}</p>

                <button
                    class="details-btn"
                    data-id="${Number(selectedFood.food_id)}"
                    data-action="details">
                    VIEW DETAILS
                </button>
            </div>
        `;

    }
else if (feature === "saver") {

    const availableFoods = foods.filter(food =>
        food.available == 1
    );

    if (availableFoods.length === 0) {
        discoveryResults.textContent =
            "No available food items found.";
        return;
    }

    // Find minimum and maximum values
    const prices = availableFoods.map(food =>
        Number(food.price) + Number(food.delivery_charge || 0)
    );

    const ratings = availableFoods.map(food =>
        Number(food.rating) || 0
    );

    const times = availableFoods.map(food =>
        Number(food.delivery_time) || 0
    );

    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);

    const minRating = Math.min(...ratings);
    const maxRating = Math.max(...ratings);

    const minTime = Math.min(...times);
    const maxTime = Math.max(...times);

    // Calculate Smart Saver score
    const rankedFoods = availableFoods.map(food => {

        const price = Number(food.price) +
                      Number(food.delivery_charge || 0);

        const rating = Number(food.rating) || 0;
        const time = Number(food.delivery_time) || 0;

        const affordability = maxPrice === minPrice
            ? 100
            : ((maxPrice - price) / (maxPrice - minPrice)) * 100;

        const quality = maxRating === minRating
            ? 100
            : ((rating - minRating) / (maxRating - minRating)) * 100;

        const speed = maxTime === minTime
            ? 100
            : ((maxTime - time) / (maxTime - minTime)) * 100;

        const score =
            (affordability * 0.30) +
            (quality * 0.50) +
            (speed * 0.20);

        return { ...food, saverScore: score };

    });

    // Highest score first
    rankedFoods.sort((a, b) =>
        b.saverScore - a.saverScore
    );

    // Display top 6 options
    discoveryResults.innerHTML = `
        <h2>💰 Best Value for Money</h2>
        <p>Ranked by affordability, rating and delivery time.</p>

        <div class="food-grid">
            ${rankedFoods.slice(0, 6).map(food => `
                <div class="food-card">
                    <h3>${escapeHTML(food.name)}</h3>
                    <p>🍴 ${escapeHTML(food.restaurant)}</p>
                    <p>💰 Food: ₹${Number(food.price).toFixed(0)}</p>
                    <p>🚚 Delivery: ₹${Number(food.delivery_charge || 0).toFixed(0)}</p>
                    <p>⭐ Rating: ${escapeHTML(food.rating)}</p>
                    <p>⏱️ ${escapeHTML(food.delivery_time)} min</p>
                    <strong>Value Score: ${food.saverScore.toFixed(1)}/100</strong>
                    <br><br>
                    <button
                        class="details-btn"
                        data-action="details"
                        data-id="${Number(food.food_id)}">
                        VIEW DETAILS
                    </button>
                </div>
            `).join("")}
        </div>
    `;

}
else if (feature === "preferences") {

    const preferredCuisine = prompt(
        "Enter cuisine: Indian, Italian, Chinese, Fast Food, Dessert, Healthy or Any"
    );

    if (!preferredCuisine) return;

    const preferredDiet = prompt(
        "Enter diet: Veg, Non-Veg or Any"
    );

    if (!preferredDiet) return;

    const cuisine = preferredCuisine.trim().toLowerCase();
    const diet = preferredDiet.trim().toLowerCase();

    const matchedFoods = foods.filter(food => {

        const cuisineMatch =
            cuisine === "any" ||
            food.cuisine?.toLowerCase() === cuisine;

        const dietMatch =
            diet === "any" ||
            (diet === "veg" &&
             food.diet === "Vegetarian") ||
            (diet === "non-veg" &&
             food.diet === "Non-Vegetarian");

        return Number(food.available) === 1 &&
               cuisineMatch &&
               dietMatch;
    });

    if (matchedFoods.length === 0) {
        discoveryResults.innerHTML =
            "<h3>No matching food found. Try another preference!</h3>";
        return;
    }

    discoveryResults.innerHTML = `
        <h2>❤️ Your Preferred Food</h2>
        <div class="food-grid">
            ${matchedFoods.map(food => `
                <div class="food-card">
                    <h3>${escapeHTML(food.name)}</h3>
                    <p>🍴 ${escapeHTML(food.restaurant)}</p>
                    <p>🌍 ${escapeHTML(food.cuisine)}</p>
                    <p>🥗 ${escapeHTML(food.diet)}</p>
                    <p>💰 ₹${Number(food.price).toFixed(0)}</p>

                    <button class="details-btn"
                        data-action="details"
                        data-id="${Number(food.food_id)}">
                        VIEW DETAILS
                    </button>
                </div>
            `).join("")}
        </div>
    `;
}

else if (feature === "popular") {

    const availableFoods = foods.filter(food =>
        Number(food.available) === 1
    );

    if (availableFoods.length === 0) {
        discoveryResults.innerHTML =
            "<h3>No popular food available.</h3>";
        return;
    }

    // Sort by rating (highest first)
    const popularFoods = [...availableFoods].sort(
        (a, b) => Number(b.rating || 0) - Number(a.rating || 0)
    );

    // Display top 6 foods
    discoveryResults.innerHTML = `
        <h2>🔥 Popular Food</h2>
        <p>Explore our highest-rated dishes!</p>

        <div class="food-grid">
            ${popularFoods.slice(0, 6).map(food => `
                <div class="food-card">

                    <h3>${escapeHTML(food.name)}</h3>

                    <p>🍴 ${escapeHTML(food.restaurant || "NomNom Restaurant")}</p>

                    <p>🌍 ${escapeHTML(food.cuisine || "")}</p>

                    <p>⭐ ${Number(food.rating || 0).toFixed(1)} / 5</p>

                    <p>💰 ₹${Number(food.price).toFixed(0)}</p>

                    <button
                        class="details-btn"
                        data-action="details"
                        data-id="${Number(food.food_id)}">
                        VIEW DETAILS
                    </button>

                </div>
            `).join("")}
        </div>
    `;
}

else if (feature === "similar") {

    const availableFoods = foods.filter(food =>
        Number(food.available) === 1
    );

    if (availableFoods.length === 0) {
        discoveryResults.innerHTML = "<h3>No food available!</h3>";
        return;
    }

    const selectedName = prompt(
        "Enter food name (Example: Paneer Tikka)"
    );

    if (!selectedName) return;

    const selectedFood = availableFoods.find(food =>
        String(food.name).trim().toLowerCase() ===
        selectedName.trim().toLowerCase()
    );

    if (!selectedFood) {
        discoveryResults.innerHTML =
            "<h3>Food not found! Check the food name.</h3>";
        return;
    }

    const similarFoods = availableFoods.filter(food => {

        if (Number(food.food_id) === Number(selectedFood.food_id)) {
            return false;
        }

      const sameCuisine =
    String(food.cuisine || "").toLowerCase() ===
    String(selectedFood.cuisine || "").toLowerCase();

const sameCategory =
    String(food.category || "").toLowerCase() ===
    String(selectedFood.category || "").toLowerCase();

const sameDiet =
    String(food.diet || "").toLowerCase() ===
    String(selectedFood.diet || "").toLowerCase();

return sameCuisine && sameCategory && sameDiet;
    });

    discoveryResults.innerHTML = `
        <h2>🍜 Similar to ${escapeHTML(selectedFood.name)}</h2>

        <p>Based on matching cuisine and food category.</p>

        <div class="food-grid">

            ${similarFoods.length > 0
                ? similarFoods.map(food => `
                    <div class="food-card">
                        <h3>${escapeHTML(food.name)}</h3>
                        <p>🌍 ${escapeHTML(food.cuisine || "")}</p>
                        <p>Category: ${escapeHTML(food.category || "")}</p>
                        <p>⭐ ${Number(food.rating || 0).toFixed(1)}</p>
                        <p>💰 ₹${Number(food.price).toFixed(0)}</p>
                    </div>
                `).join("")
                : "<p>No similar food found.</p>"
            }

        </div>
    `;
}
else if (feature === "gems") {

    discoveryResults.innerHTML = "<p>Finding hidden gems...</p>";

    fetch("http://localhost:3000/hidden-gems")
        .then(response => {
            if (!response.ok) {
                throw new Error("Hidden Gems API failed");
            }
            return response.json();
        })
        .then(gems => {

            if (!gems.length) {
                discoveryResults.innerHTML =
                    "<h3>No hidden gems found.</h3>";
                return;
            }

            discoveryResults.innerHTML = `
                <h2>💎 Hidden Gems</h2>
                <p>Discover underrated restaurants!</p>

                <div class="food-grid">
                    ${gems.map(restaurant => `
                        <div class="food-card">
                            <h3>${escapeHTML(restaurant.restaurant)}</h3>
                            <p>⭐ Rating: ${Number(restaurant.avg_rating).toFixed(1)}</p>
                            <p>🍽️ Food items: ${restaurant.total_foods}</p>
                            <p>⏱️ Delivery: ${restaurant.delivery_time} min</p>
                            <p>🚚 Delivery charge: ₹${Number(restaurant.delivery_charge).toFixed(0)}</p>
      <button
    class="details-btn"
    data-action="view-menu"
    data-restaurant="${escapeHTML(restaurant.restaurant)}">
    VIEW MENU
</button>
                            </div>
                    `).join("")}
                </div>
            `;
        })
        .catch(error => {
            console.error("Hidden Gems Error:", error);
            discoveryResults.innerHTML =
                "<p>Could not load Hidden Gems. Check the server.</p>";
        });
}
});
discoveryResults.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const action = button.dataset.action;

    if (action === "view-menu") {

        const restaurantName = button.dataset.restaurant;

        const restaurantFoods = foods.filter(food =>
            food.restaurant?.trim().toLowerCase() ===
            restaurantName.trim().toLowerCase()
        );

        if (restaurantFoods.length === 0) {
            alert("No food items found for this restaurant.");
            return;
        }

        discoveryResults.innerHTML = `
            <h2>🍽️ ${escapeHTML(restaurantName)} - Menu</h2>

            <div class="food-grid">
                ${restaurantFoods.map(food => `
                    <div class="food-card">
                        <h3>${escapeHTML(food.name)}</h3>
                        <p>💰 ₹${Number(food.price).toFixed(0)}</p>
                        <p>⭐ ${Number(food.rating || 0).toFixed(1)}</p>

                        <button
                            class="details-btn"
                            data-action="details"
                            data-id="${Number(food.food_id)}">
                            VIEW DETAILS
                        </button>
                    </div>
                `).join("")}
            </div>
        `;
    }

    else if (action === "details") {
        const foodId = Number(button.dataset.id);
        showDetails(foodId);
    }
});