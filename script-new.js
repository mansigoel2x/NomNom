
/* =========================================
   NOM NOM - MASTER CONSOLIDATED SCRIPT
   PART 1: FOOD DISCOVERY + DSA
========================================= */

const API_BASE = "http://localhost:5000";

// =========================================
// 1. APPLICATION DATA
// =========================================

let foods = [];
let currentSort = "default";
let activeRecommendationMode = null;
let recommendedFoods = null;

let cart = JSON.parse(localStorage.getItem("nomNomCart")) || [];
let wishlist = JSON.parse(localStorage.getItem("nomNomWishlist")) || [];

let selectedFoodForCustomization = null;
let appliedCoupon = null;

// =========================================
// 2. HTML ELEMENTS
// =========================================

const findFoodBtn = document.getElementById("findFoodBtn");
const searchInput = document.getElementById("searchInput");

const cuisine = document.getElementById("discoveryCuisine");
const budget = document.getElementById("budget");
const diet = document.getElementById("discoveryDiet");
const rating = document.getElementById("rating");

const resultContainer = document.getElementById("results");

const recommendationStatus =
    document.getElementById("recommendationStatus");

const recommendationResults =
    document.getElementById("recommendationResults");

// =========================================
// 3. FOOD GRID AND SORTING
// =========================================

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

if (resultContainer) {
    resultContainer.appendChild(sortContainer);
    resultContainer.appendChild(foodGrid);
}

// =========================================
// 4. HELPER FUNCTION
// =========================================

function escapeHTML(value) {
    return String(value ?? "").replace(
        /[&<>"']/g,
        character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[character]
    );
}

function normalizeText(value) {
    return String(value || "")
        .toLowerCase()
        .trim()
        .replace(/\s+/g, "-");
}

// =========================================
// 5. LOAD FOODS FROM MYSQL
// =========================================

async function loadFoods() {

    if (foodGrid) {
        foodGrid.innerHTML = `
            <div class="loading-message">
                <h2>Finding something delicious...</h2>
                <p>Loading your food collection.</p>
            </div>
        `;
    }

    try {
        const response = await fetch(`${API_BASE}/foods`);

        if (!response.ok) {
            throw new Error("Could not fetch food data");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
            throw new Error("Invalid food data received");
        }

        foods = data;

        console.log("Nom Nom foods loaded:", foods);

        applyFilters();

        loadTodaysSpecials();
        loadHiddenGems();

    } catch (error) {
        console.error("Food loading error:", error);

        foodGrid.innerHTML = `
            <div class="no-results">
                <h2>Oops! Something went wrong.</h2>
                <p>We couldn't load your food collection.</p>
                <p>Make sure your backend is running on port 5000.</p>
                <button onclick="loadFoods()">TRY AGAIN</button>
            </div>
        `;
    }
}

// =========================================
// 6. FILTER FOOD
// =========================================

function applyFilters() {

    activeRecommendationMode = null;
    recommendedFoods = null;

    if (recommendationStatus) {
        recommendationStatus.textContent =
            "Showing food based on your search and filters.";
    }

    document.querySelectorAll(".recommendation-btn")
        .forEach(button => button.classList.remove("active"));

    const searchValue =
        searchInput?.value.toLowerCase().trim() || "";

    const cuisineValue = cuisine?.value || "all";

    const budgetValue =
        budget?.value === "all" || !budget?.value
            ? Infinity
            : Number(budget.value);

    const dietValue = diet?.value || "all";
    const ratingValue = Number(rating?.value || 0);

    let filteredFoods = foods.filter(food => {

        const foodName = normalizeText(food.name);
        const foodCuisine = normalizeText(food.cuisine);
        const foodDiet = normalizeText(food.diet);
        const restaurant = normalizeText(food.restaurant);

        const matchesSearch =
            !searchValue ||
            foodName.includes(normalizeText(searchValue)) ||
            restaurant.includes(normalizeText(searchValue));

        const selectedCuisine = normalizeText(cuisineValue);

        const matchesCuisine =
            cuisineValue === "all" ||
            foodCuisine.includes(selectedCuisine);

        const totalCost =
            Number(food.price || 0) +
            Number(food.delivery_charge || 0);

        const matchesBudget = totalCost <= budgetValue;

        const matchesDiet =
            dietValue === "all" ||
            foodDiet === normalizeText(dietValue);

        const matchesRating =
            Number(food.rating || 0) >= ratingValue;

        return (
            matchesSearch &&
            matchesCuisine &&
            matchesBudget &&
            matchesDiet &&
            matchesRating
        );
    });

    sortFoods(filteredFoods);

    displayResults(filteredFoods);
}

// =========================================
// 7. SORT FOOD
// =========================================

function sortFoods(items) {

    if (currentSort === "price-low") {
        items.sort((a, b) =>
            Number(a.price) - Number(b.price)
        );
    }

    else if (currentSort === "price-high") {
        items.sort((a, b) =>
            Number(b.price) - Number(a.price)
        );
    }

    else if (currentSort === "rating") {
        items.sort((a, b) =>
            Number(b.rating) - Number(a.rating)
        );
    }

    else if (currentSort === "delivery") {
        items.sort((a, b) =>
            Number(a.delivery_time) - Number(b.delivery_time)
        );
    }
}

// =========================================
// 8. FOOD CARD DISPLAY
// =========================================

function displayResults(results) {

    if (!foodGrid) return;

    foodGrid.innerHTML = "";

    const oldCount = document.getElementById("resultCount");

    if (oldCount) oldCount.remove();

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

    results.forEach(food => {

        const card = document.createElement("article");
        card.className = "food-card";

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
            : `<div class="food-fallback">🍽️</div>`;

        const scoreHTML =
            activeRecommendationMode &&
            food.score !== undefined
                ? `<span class="dsa-score">
                    DSA SCORE: ${Number(food.score).toFixed(0)}/100
                   </span>`
                : "";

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
                    ${scoreHTML}
                </div>

                <h3>${escapeHTML(food.name)}</h3>

                <p class="restaurant-name">
                    🍴 ${escapeHTML(food.restaurant)}
                </p>

                <div class="food-info">
                    <strong>₹${Number(food.price).toFixed(0)}</strong>
                    <span>⭐ ${escapeHTML(food.rating)}</span>
                </div>

                <div class="delivery-info">
                    <span>🚚 ${escapeHTML(food.delivery_time)} min</span>
                    <span>₹${Number(food.delivery_charge).toFixed(0)} delivery</span>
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

                    <button
                        class="wishlist-btn"
                        data-action="wishlist"
                        data-id="${Number(food.food_id)}">
                        ♡
                    </button>

                </div>
            </div>
        `;

        foodGrid.appendChild(card);
    });
}

// =========================================
// 9. DSA RECOMMENDATION API
// =========================================

async function getRecommendations(mode) {

    activeRecommendationMode = mode;

    document.querySelectorAll(".recommendation-btn")
        .forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.mode === mode
            );
        });

    if (recommendationStatus) {
        recommendationStatus.textContent =
            "Our DSA engine is finding your best matches...";
    }

    try {

        const params = new URLSearchParams();

        params.set("mode", mode);
        params.set("budget", budget?.value === "all" ? 0 : budget?.value || 0);
        params.set("minRating", rating?.value || 0);

        const selectedCuisine = cuisine?.value || "all";
        const selectedDiet = diet?.value || "all";

        params.set(
            "cuisine",
            selectedCuisine === "all"
                ? "All"
                : selectedCuisine.replace("-", " ")
        );

        params.set(
            "diet",
            selectedDiet === "all"
                ? "All"
                : selectedDiet
        );

        params.set("maxDeliveryTime", 0);

        const response = await fetch(
            `${API_BASE}/recommendations?${params.toString()}`
        );

        if (!response.ok) {
            throw new Error("Recommendation request failed");
        }

        const data = await response.json();

        if (!data.success || !Array.isArray(data.recommendations)) {
            throw new Error("Invalid recommendation data");
        }

        recommendedFoods = data.recommendations;

        if (recommendationStatus) {
            recommendationStatus.textContent =
                `${recommendedFoods.length} recommendations found.`;
        }

        displayResults(recommendedFoods);

    } catch (error) {

        console.error("Recommendation error:", error);

        activeRecommendationMode = null;
        recommendedFoods = null;

        if (recommendationStatus) {
            recommendationStatus.textContent =
                "Could not load recommendations. Check your backend and C++ engine.";
        }
    }
}

// =========================================
// 10. RECOMMENDATION BUTTONS
// =========================================

document.querySelectorAll(".recommendation-btn")
    .forEach(button => {

        button.addEventListener("click", () => {
            getRecommendations(button.dataset.mode);
        });
    });

// =========================================
// 11. SEARCH AND FILTER EVENTS
// =========================================

findFoodBtn?.addEventListener("click", () => {

    applyFilters();

    document.getElementById("results")?.scrollIntoView({
        behavior: "smooth"
    });
});

searchInput?.addEventListener("input", applyFilters);

cuisine?.addEventListener("change", applyFilters);
budget?.addEventListener("change", applyFilters);
diet?.addEventListener("change", applyFilters);
rating?.addEventListener("change", applyFilters);

sortSelect.addEventListener("change", () => {
    currentSort = sortSelect.value;
    applyFilters();
});

// =========================================
// 12. CATEGORY BUTTONS
// =========================================

document.querySelectorAll(".category-item")
    .forEach(button => {

        button.addEventListener("click", () => {

            if (cuisine) {
                cuisine.value = button.dataset.cuisine;
            }

            document.querySelectorAll(".category-item")
                .forEach(item => item.classList.remove("active"));

            button.classList.add("active");

            applyFilters();

            document.getElementById("results")?.scrollIntoView({
                behavior: "smooth"
            });
        });
    });

// =========================================
// 13. FOOD DETAILS MODAL
// =========================================

function showDetails(foodId) {

    const food = foods.find(
        item => Number(item.food_id) === Number(foodId)
    );

    if (!food) return;

    document.getElementById("modalFoodName").textContent = food.name;
    document.getElementById("modalCuisine").textContent = food.cuisine;
    document.getElementById("modalPrice").textContent = food.price;
    document.getElementById("modalDiet").textContent = food.diet;
    document.getElementById("modalRating").textContent = food.rating;
    document.getElementById("modalRestaurant").textContent = food.restaurant;

    document.getElementById("modalDelivery").textContent =
        `${food.delivery_time} min • ₹${food.delivery_charge}`;

    document.getElementById("foodModal").style.display = "flex";
}

function closeModal() {
    document.getElementById("foodModal").style.display = "none";
}

document.getElementById("foodModal")?.addEventListener("click", event => {
    if (event.target.id === "foodModal") {
        closeModal();
    }
});

// =========================================
// 14. ORDER NOW
// =========================================


function orderFood(foodId) {

    const food = foods.find(
        item => Number(item.food_id) === Number(foodId)
    );

    if (!food) return;

    const order = {
        foodId: food.food_id,
        name: food.name,
        restaurant: food.restaurant,
        price: Number(food.price),
        deliveryCharge: Number(food.delivery_charge || 0),
        deliveryTime: food.delivery_time,
        quantity: 1
    };

    localStorage.setItem(
        "nomNomOrder",
        JSON.stringify(order)
    );

    window.location.href = "order.html";
}

// =========================================
// 15. FOOD CARD ACTIONS
// =========================================

foodGrid.addEventListener("click", event => {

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

    else if (action === "wishlist") {
        addToWishlist(foodId);
    }
});

// Part 2 will define addToWishlist and remaining features.


/* =========================================
   PART 2: ACCOUNT + CART + WISHLIST
   + COUPONS + CUSTOMIZATION
========================================= */

// =========================================

/* =========================================
   16. ACCOUNT AND AUTHENTICATION
========================================= */

const authButton = document.getElementById("authButton");
const authModal = document.getElementById("authModal");
const authForm = document.getElementById("authForm");
const accountModal = document.getElementById("accountModal");

const authName = document.getElementById("authName");
const authEmail = document.getElementById("authEmail");
const authPhone = document.getElementById("authPhone");
const authPassword = document.getElementById("authPassword");

const nameGroup = document.getElementById("nameGroup");
const phoneGroup = document.getElementById("phoneGroup");

const authTitle = document.getElementById("authTitle");
const authSubtitle = document.getElementById("authSubtitle");
const authSubmit = document.getElementById("authSubmit");
const authSwitchButton = document.getElementById("authSwitchButton");
const authSwitchText = document.getElementById("authSwitchText");
const authMessage = document.getElementById("authMessage");

let currentUser =
    JSON.parse(localStorage.getItem("nomNomUser")) || null;

let authToken = localStorage.getItem("nomNomToken") || null;

let isRegisterMode = false;


// =========================================
// 17. OPEN AND CLOSE AUTH MODAL
// =========================================

authButton?.addEventListener("click", () => {

    if (authToken && currentUser) {
        accountModal.style.display = "flex";
    } else {
        authModal.style.display = "flex";
        setAuthMode(false);
    }
});

function closeAuthModal() {
    if (authModal) authModal.style.display = "none";
}

function closeAccountModal() {
    if (accountModal) accountModal.style.display = "none";
}

document.getElementById("closeAuthModal")
    ?.addEventListener("click", closeAuthModal);

document.getElementById("closeAccountModal")
    ?.addEventListener("click", closeAccountModal);


// =========================================
// 18. SWITCH LOGIN AND REGISTER MODE
// =========================================

function setAuthMode(registerMode) {

    isRegisterMode = registerMode;

    if (nameGroup) {
        nameGroup.style.display = registerMode ? "block" : "none";
    }

    if (phoneGroup) {
        phoneGroup.style.display = registerMode ? "block" : "none";
    }

    if (authName) authName.required = registerMode;
    if (authPhone) authPhone.required = registerMode;

    if (authTitle) {
        authTitle.textContent = registerMode
            ? "Create Your Account"
            : "Welcome Back!";
    }

    if (authSubtitle) {
        authSubtitle.textContent = registerMode
            ? "Join Nom Nom and discover your favourite food."
            : "Log in to continue your food journey.";
    }

    if (authSubmit) {
        authSubmit.textContent = registerMode
            ? "SIGN UP"
            : "LOGIN";
    }

    if (authSwitchText) {
        authSwitchText.textContent = registerMode
            ? "Already have an account?"
            : "Don't have an account?";
    }

    if (authSwitchButton) {
        authSwitchButton.textContent = registerMode
            ? "Login"
            : "Sign Up";
    }

    if (authMessage) authMessage.textContent = "";
}

authSwitchButton?.addEventListener("click", () => {
    setAuthMode(!isRegisterMode);
});


// =========================================
// 19. LOGIN AND REGISTRATION
// =========================================

authForm?.addEventListener("submit", async event => {

    event.preventDefault();

    const name = authName?.value.trim() || "";
    const email = authEmail?.value.trim() || "";
    const phone = authPhone?.value.trim() || "";
    const password = authPassword?.value || "";

    const endpoint = isRegisterMode
        ? "/register"
        : "/login";

    const payload = isRegisterMode
        ? {
            full_name: name,
            email,
            phone,
            password
        }
        : {
            email,
            password
        };

    if (authSubmit) {
        authSubmit.disabled = true;
        authSubmit.textContent = "PLEASE WAIT...";
    }

    try {

        const response = await fetch(`${API_BASE}${endpoint}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Authentication failed.");
        }

        if (!data.token || !data.user) {
            throw new Error("The server returned incomplete account details.");
        }

        authToken = data.token;
        currentUser = data.user;

        localStorage.setItem("nomNomToken", authToken);
        localStorage.setItem(
            "nomNomUser",
            JSON.stringify(currentUser)
        );

        updateAccountUI();

        closeAuthModal();
        authForm.reset();

        alert(
            isRegisterMode
                ? "Welcome to Nom Nom! Your account has been created."
                : "Login successful! Welcome back."
        );

    } catch (error) {

        console.error("Authentication error:", error);

        if (authMessage) {
            authMessage.textContent = error.message;
        } else {
            alert(error.message);
        }

    } finally {

        if (authSubmit) {
            authSubmit.disabled = false;
            authSubmit.textContent = isRegisterMode
                ? "SIGN UP"
                : "LOGIN";
        }
    }
});


// =========================================
// 20. ACCOUNT UI AND LOGOUT
// =========================================

function updateAccountUI() {

    if (authButton) {
        authButton.textContent =
            currentUser && authToken
                ? `Hi, ${currentUser.full_name || "User"}`
                : "Login / Sign Up";
    }

    const accountName = document.getElementById("accountName");
    const accountEmail = document.getElementById("accountEmail");

    if (accountName) {
        accountName.textContent =
            currentUser?.full_name || "Guest";
    }

    if (accountEmail) {
        accountEmail.textContent =
            currentUser?.email || "";
    }
}

function logoutUser() {

    localStorage.removeItem("nomNomToken");
    localStorage.removeItem("nomNomUser");

    authToken = null;
    currentUser = null;

    updateAccountUI();
    closeAccountModal();

    alert("You have been logged out.");
}

document.getElementById("logoutButton")
    ?.addEventListener("click", logoutUser);


// =========================================
// 21. CART STORAGE
// =========================================

function saveCart() {
    localStorage.setItem("nomNomCart", JSON.stringify(cart));
}

function addToCart(foodId, quantity = 1) {

    const food = foods.find(
        item => Number(item.food_id) === Number(foodId)
    );

    if (!food) {
        alert("Food item not found.");
        return;
    }

    const existingItem = cart.find(
        item => Number(item.food_id) === Number(foodId)
    );

    if (existingItem) {
        existingItem.quantity += Number(quantity);
    } else {
        cart.push({
             food_id: food.food_id,
    name: food.name,
    restaurant: food.restaurant,
    price: Number(food.price),
    delivery_charge: Number(food.delivery_charge || 0),
    delivery_time: food.delivery_time,
    image: food.image,
    quantity: Number(quantity)
        });
    }

    saveCart();
    renderCart();

    alert(`${food.name} added to your cart!`);
}

// =========================================
// 22. REMOVE CART ITEM
// =========================================

function removeFromCart(foodId) {

    cart = cart.filter(
        item => Number(item.food_id) !== Number(foodId)
    );

    saveCart();
    renderCart();
}

// =========================================
// 23. CHANGE CART QUANTITY
// =========================================

function updateCartQuantity(foodId, change) {

    const item = cart.find(
        product => Number(product.food_id) === Number(foodId)
    );

    if (!item) return;

    item.quantity += Number(change);

    if (item.quantity <= 0) {
        removeFromCart(foodId);
        return;
    }

    saveCart();
    renderCart();
}

// =========================================
// 24. RENDER CART
// =========================================

function renderCart() {

    const cartItems = document.getElementById("cartItems");

    if (!cartItems) return;

    cartItems.innerHTML = "";

    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <h3>Your cart is empty 🛒</h3>
                <p>Discover something delicious!</p>
            </div>
        `;
    }

    let subtotal = 0;
    let delivery = 0;

    cart.forEach(item => {

        const quantity = Number(item.quantity || 1);
        const price = Number(item.price || 0);
        const deliveryCharge = Number(item.delivery_charge || 0);

        subtotal += price * quantity;
        delivery += deliveryCharge;

        const row = document.createElement("div");
        row.className = "cart-item";

        row.innerHTML = `
            <div class="cart-item-details">
                <h4>${escapeHTML(item.name)}</h4>
                <p>${escapeHTML(item.restaurant || "")}</p>
                <strong>₹${(price * quantity).toFixed(2)}</strong>
            </div>

            <div class="cart-quantity">
                <button
                    onclick="updateCartQuantity(${Number(item.food_id)}, -1)">
                    −
                </button>

                <span>${quantity}</span>

                <button
                    onclick="updateCartQuantity(${Number(item.food_id)}, 1)">
                    +
                </button>
            </div>

            <button
                class="remove-cart-item"
                onclick="removeFromCart(${Number(item.food_id)})">
                Remove
            </button>
        `;

        cartItems.appendChild(row);
    });

    const discount = Number(appliedCoupon?.discount || 0);

    const total = Math.max(0, subtotal + delivery - discount);

    const subtotalElement = document.getElementById("cartSubtotal");
    const deliveryElement = document.getElementById("cartDelivery");
    const discountElement = document.getElementById("cartDiscount");
    const totalElement = document.getElementById("cartTotal");

    if (subtotalElement) {
        subtotalElement.textContent = `₹${subtotal.toFixed(2)}`;
    }

    if (deliveryElement) {
        deliveryElement.textContent = `₹${delivery.toFixed(2)}`;
    }

    if (discountElement) {
        discountElement.textContent = `₹${discount.toFixed(2)}`;
    }

    if (totalElement) {
        totalElement.textContent = `₹${total.toFixed(2)}`;
    }

    const cartCount = document.getElementById("cartCount");

    if (cartCount) {
        cartCount.textContent = cart.reduce(
            (sum, item) => sum + Number(item.quantity || 1),
            0
        );
    }
}

// =========================================
// 25. OPEN AND CLOSE CART
// =========================================

function openCart() {

    renderCart();

    const cartModal = document.getElementById("cartModal");

    if (cartModal) {
        cartModal.style.display = "flex";
    }
}

function closeCart() {

    const cartModal = document.getElementById("cartModal");

    if (cartModal) {
        cartModal.style.display = "none";
    }
}

// =========================================
// 26. CHECKOUT
// =========================================


function checkoutCart() {

    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    if (!authToken) {
        alert("Please login before placing an order.");
        closeCart();

        if (authModal) {
            authModal.style.display = "flex";
        }

        return;
    }

    if (cart.length > 1) {
        alert(
            "Your current checkout supports one food item at a time. " +
            "Please keep one item in your cart."
        );
        return;
    }

    const item = cart[0];

    const order = {
        foodId: item.food_id,
        name: item.name,
        restaurant: item.restaurant,
        price: Number(item.price),
        deliveryCharge: Number(item.delivery_charge || 0),
        deliveryTime: item.delivery_time || "",
        quantity: Number(item.quantity || 1)
    };

    localStorage.setItem("nomNomOrder", JSON.stringify(order));

    window.location.href = "order.html";
}

// =========================================
// 27. WISHLIST
// =========================================

function saveWishlist() {
    localStorage.setItem(
        "nomNomWishlist",
        JSON.stringify(wishlist)
    );
}

function addToWishlist(foodId) {

    const food = foods.find(
        item => Number(item.food_id) === Number(foodId)
    );

    if (!food) return;

    const alreadyAdded = wishlist.some(
        item => Number(item.food_id) === Number(foodId)
    );

    if (alreadyAdded) {
        alert("This item is already in your wishlist.");
        return;
    }

    wishlist.push({
        food_id: food.food_id,
        name: food.name,
        price: Number(food.price),
        image: food.image
    });

    saveWishlist();

    alert(`${food.name} added to your wishlist!`);
}

function removeFromWishlist(foodId) {

    wishlist = wishlist.filter(
        item => Number(item.food_id) !== Number(foodId)
    );

    saveWishlist();
    renderWishlist();
}

// =========================================
// 28. WISHLIST PAGE
// =========================================

function renderWishlist() {

    const wishlistContainer =
        document.getElementById("wishlistItems");

    if (!wishlistContainer) return;

    wishlistContainer.innerHTML = "";

    if (wishlist.length === 0) {
        wishlistContainer.innerHTML = `
            <div class="empty-wishlist">
                <h2>Your wishlist is empty ♡</h2>
                <p>Save your favourite dishes here.</p>
            </div>
        `;
        return;
    }

    wishlist.forEach(item => {

        const card = document.createElement("div");
        card.className = "wishlist-item";

        card.innerHTML = `
            <h3>${escapeHTML(item.name)}</h3>
            <p>₹${Number(item.price).toFixed(2)}</p>

            <button
                onclick="removeFromWishlist(${Number(item.food_id)})">
                REMOVE
            </button>

            <button
                onclick="addToCart(${Number(item.food_id)})">
                ADD TO CART
            </button>
        `;

        wishlistContainer.appendChild(card);
    });
}

// =========================================
// 29. APPLY COUPON
// =========================================

async function applyCoupon() {

    const couponInput = document.getElementById("couponCode");

    if (!couponInput) return;

    const code = couponInput.value.trim().toUpperCase();

    const messageElement =
        document.getElementById("couponMessage");

    if (!code) {
        if (messageElement) {
            messageElement.textContent = "Please enter a coupon code.";
        }
        return;
    }

    const subtotal = cart.reduce(
        (sum, item) =>
            sum + Number(item.price) * Number(item.quantity || 1),
        0
    );

    const delivery = cart.reduce(
        (sum, item) =>
            sum + Number(item.delivery_charge || 0),
        0
    );

    try {

        const response = await fetch(`${API_BASE}/apply-coupon`, {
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

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Coupon could not be applied.");
        }

        appliedCoupon = {
            code,
            discount: Number(data.discount || 0)
        };

        if (messageElement) {
            messageElement.textContent =
                `Coupon ${code} applied successfully!`;
        }

        renderCart();

    } catch (error) {

        appliedCoupon = null;

        if (messageElement) {
            messageElement.textContent = error.message;
        }

        renderCart();
    }
}

// =========================================
// 30. REMOVE COUPON
// =========================================

function removeCoupon() {

    appliedCoupon = null;

    const couponInput = document.getElementById("couponCode");
    const messageElement = document.getElementById("couponMessage");

    if (couponInput) couponInput.value = "";

    if (messageElement) {
        messageElement.textContent = "Coupon removed.";
    }

    renderCart();
}

// =========================================
// 31. FOOD CUSTOMIZATION
// =========================================

function openCustomization(foodId) {

    const food = foods.find(
        item => Number(item.food_id) === Number(foodId)
    );

    if (!food) return;

    selectedFoodForCustomization = food;

    const modal = document.getElementById("customModal");

    if (!modal) {
        alert("Customization window is not available.");
        return;
    }

    const nameElement = document.getElementById("customFoodName");

    if (nameElement) {
        nameElement.textContent = food.name;
    }

    modal.style.display = "flex";

    updateCustomizationPrice();
}

function closeCustomization() {

    const modal = document.getElementById("customModal");

    if (modal) {
        modal.style.display = "none";
    }

    selectedFoodForCustomization = null;
}

// =========================================
// 32. CUSTOMIZATION PRICE
// =========================================

function updateCustomizationPrice() {

    if (!selectedFoodForCustomization) return;

    const size = document.getElementById("foodSize");
    const extra = document.getElementById("extraPrice");

    const sizePrices = {
        small: 0,
        medium: 50,
        large: 100
    };

    const selectedSize = normalizeText(size?.value || "small");

    const extraPrice = sizePrices[selectedSize] || 0;

    if (extra) {
        extra.textContent =
            `₹${Number(selectedFoodForCustomization.price) + extraPrice}`;
    }
}

// =========================================
// 33. ADD CUSTOMIZED FOOD
// =========================================

function addCustomizedFood() {

    if (!selectedFoodForCustomization) return;

    const food = selectedFoodForCustomization;

    const size = document.getElementById("foodSize")?.value || "Small";
    const spice = document.getElementById("spiceLevel")?.value || "Medium";

    const sizePrices = {
        small: 0,
        medium: 50,
        large: 100
    };

    const extraPrice =
        sizePrices[normalizeText(size)] || 0;

    cart.push({
        food_id: food.food_id,
        name: `${food.name} (${size}, ${spice})`,
        restaurant: food.restaurant,
        price: Number(food.price) + extraPrice,
        delivery_charge: Number(food.delivery_charge || 0),
        quantity: 1,
        customization: {
            size,
            spice
        }
    });

    saveCart();
    renderCart();
    closeCustomization();

    alert("Customized food added to your cart!");
}

// =========================================
// 34. CUSTOMIZATION EVENT LISTENERS
// =========================================

document.getElementById("foodSize")
    ?.addEventListener("change", updateCustomizationPrice);

document.getElementById("addCustomizedFood")
    ?.addEventListener("click", addCustomizedFood);

// =========================================
// 35. INITIALIZE PART 2 FEATURES
// =========================================

updateAccountUI();
renderCart();
renderWishlist();

// End of Part 2

/* =========================================
   PART 3: SPECIALS + DISCOVERY
   + HIDDEN GEMS + DELIVERY RANKING
========================================= */

// =========================================
// 36. TODAY'S SPECIALS
// =========================================

async function loadTodaysSpecials() {

    const container =
        document.getElementById("specialFoodGrid");

    if (!container) return;

    try {

        const response = await fetch(`${API_BASE}/specials`);

        if (!response.ok) {
            throw new Error("Could not load today's specials");
        }

        const data = await response.json();

        const specials = Array.isArray(data)
            ? data
            : data.specials || [];

        container.innerHTML = "";

        if (specials.length === 0) {
            container.innerHTML =
                "<p>No specials available right now.</p>";
            return;
        }

        specials.forEach(item => {

            const card = document.createElement("div");
            card.className = "special-card";

            card.innerHTML = `
                <div class="special-image">
                    ${
                        item.image
                            ? `<img src="${escapeHTML(item.image)}"
                                   alt="${escapeHTML(item.name)}">`
                            : "🍽️"
                    }
                </div>

                <div class="special-content">
                    <h3>${escapeHTML(item.name)}</h3>
                    <p>${escapeHTML(item.description || "Today's special pick!")}</p>
                    <strong>₹${Number(item.price || 0).toFixed(0)}</strong>

                    <button
                        onclick="addSpecialToCart(${Number(item.food_id || item.id || 0)})">
                        ADD TO CART
                    </button>
                </div>
            `;

            container.appendChild(card);
        });

    } catch (error) {

        console.error("Specials error:", error);

        container.innerHTML =
            "<p>Today's specials are temporarily unavailable.</p>";
    }
}

function addSpecialToCart(foodId) {

    const food = foods.find(
        item => Number(item.food_id) === Number(foodId)
    );

    if (food) {
        addToCart(foodId);
    } else {
        alert("This special is not available in the current food list.");
    }
}

// =========================================
// 37. MOOD-BASED FOOD DISCOVERY
// =========================================

function discoverByMood(mood) {

    const moodResults =
        document.getElementById("moodResults");

    if (!moodResults) return;

    const moodKeywords = {

        happy: [
            "pizza",
            "burger",
            "dessert",
            "cake",
            "fries"
        ],

        sad: [
            "chocolate",
            "pasta",
            "dessert",
            "ice cream"
        ],

        healthy: [
            "salad",
            "healthy",
            "bowl",
            "fruit"
        ],

        hungry: [
            "biryani",
            "thali",
            "pizza",
            "burger"
        ],

        spicy: [
            "spicy",
            "paneer",
            "chilli",
            "schezwan"
        ],

        sweet: [
            "dessert",
            "cake",
            "chocolate",
            "ice cream"
        ],

        comfort: [
            "pasta",
            "noodles",
            "rice",
            "pizza"
        ]
    };

    const keywords = moodKeywords[normalizeText(mood)] || [];

    const matchingFoods = foods.filter(food => {

        const searchableText = [
            food.name,
            food.category,
            food.cuisine,
            food.tags,
            food.meal_type
        ].join(" ").toLowerCase();

        return keywords.some(keyword =>
            searchableText.includes(keyword)
        );
    });

    moodResults.innerHTML = "";

    if (matchingFoods.length === 0) {
        moodResults.innerHTML = `
            <p>No matches for this mood right now.
            Try another mood!</p>
        `;
        return;
    }

    matchingFoods.forEach(food => {

        const card = document.createElement("div");

        card.className = "mood-result-card";

        card.innerHTML = `
            <h3>${escapeHTML(food.name)}</h3>
            <p>${escapeHTML(food.cuisine)}</p>
            <strong>₹${Number(food.price).toFixed(0)}</strong>

            <button onclick="addToCart(${Number(food.food_id)})">
                ADD TO CART
            </button>
        `;

        moodResults.appendChild(card);
    });
}

// =========================================
// 38. MOOD BUTTON EVENTS
// =========================================

document.querySelectorAll(".mood-card")
    .forEach(button => {

        button.addEventListener("click", () => {

            const mood =
                button.dataset.mood ||
                button.dataset.category ||
                button.textContent.trim();

            discoverByMood(mood);
        });
    });

// =========================================
// 39. HIDDEN GEMS
// =========================================

async function loadHiddenGems() {

    const container =
        document.getElementById("discoveryResults");

    if (!container) return;

    try {

        const response = await fetch(`${API_BASE}/hidden-gems`);

        if (!response.ok) {
            throw new Error("Could not load hidden gems");
        }

        const data = await response.json();

        const gems = Array.isArray(data)
            ? data
            : data.gems || [];

        if (gems.length === 0) return;

        container.innerHTML = "";

        gems.forEach(food => {

            const card = document.createElement("div");

            card.className = "discovery-food-card";

            card.innerHTML = `
                <h3>💎 ${escapeHTML(food.name)}</h3>
                <p>${escapeHTML(food.cuisine || "")}</p>
                <p>⭐ ${escapeHTML(food.rating || "New")}</p>
                <strong>₹${Number(food.price || 0).toFixed(0)}</strong>

                <button
                    onclick="addToCart(${Number(food.food_id)})">
                    ADD TO CART
                </button>
            `;

            container.appendChild(card);
        });

    } catch (error) {

        console.error("Hidden gems error:", error);
    }
}

// =========================================
// 40. DISCOVERY HUB
// =========================================

function discoverFoods(type) {

    let matchingFoods = [];

    if (type === "popular") {

        matchingFoods = [...foods]
            .sort((a, b) =>
                Number(b.rating || 0) - Number(a.rating || 0)
            )
            .slice(0, 8);
    }

    else if (type === "budget") {

        matchingFoods = foods.filter(
            food => Number(food.price) <= 200
        );
    }

    else if (type === "healthy") {

        matchingFoods = foods.filter(
            food =>
                String(food.is_healthy) === "1" ||
                normalizeText(food.diet) === "veg" ||
                String(food.tags || "").toLowerCase().includes("healthy")
        );
    }

    else if (type === "surprise") {

        matchingFoods = [...foods]
            .sort(() => Math.random() - 0.5)
            .slice(0, 5);
    }

    else if (type === "gems") {

        loadHiddenGems();
        return;
    }

    else {

        matchingFoods = [...foods];
    }

    displayDiscoveryResults(matchingFoods);
}

// =========================================
// 41. DISPLAY DISCOVERY RESULTS
// =========================================

function displayDiscoveryResults(items) {

    const container =
        document.getElementById("discoveryResults");

    if (!container) return;

    container.innerHTML = "";

    if (!items.length) {
        container.innerHTML =
            "<p>No food found in this category.</p>";
        return;
    }

    items.forEach(food => {

        const card = document.createElement("div");

        card.className = "discovery-food-card";

        card.innerHTML = `
            <h3>${escapeHTML(food.name)}</h3>
            <p>${escapeHTML(food.cuisine || "")}</p>
            <p>⭐ ${escapeHTML(food.rating || "New")}</p>
            <strong>₹${Number(food.price || 0).toFixed(0)}</strong>

            <button
                onclick="addToCart(${Number(food.food_id)})">
                ADD TO CART
            </button>
        `;

        container.appendChild(card);
    });
}

// =========================================
// 42. DISCOVERY HUB BUTTON EVENTS
// =========================================

document.querySelectorAll("[data-discovery]")
    .forEach(button => {

        button.addEventListener("click", () => {

            const type = button.dataset.discovery;

            discoverFoods(type);
        });
    });

// =========================================
// 43. DELIVERY RANKING
// =========================================

async function rankDeliveryOptions() {

    const container =
        document.getElementById("deliveryRankingResults");

    const button =
        document.getElementById("rankDeliveryBtn");

    if (!container) return;

    if (button) {
        button.disabled = true;
        button.textContent = "RANKING...";
    }

    container.innerHTML =
        "<p>Calculating delivery rankings...</p>";

    try {

        const response = await fetch(
            `${API_BASE}/api/rank-delivery`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    restaurants: foods
                })
            }
        );

        if (!response.ok) {
            throw new Error("Delivery ranking failed");
        }

        const data = await response.json();

        const ranked = Array.isArray(data)
            ? data
            : data.rankedRestaurants || data.results || [];

        container.innerHTML = "";

        if (!ranked.length) {
            container.innerHTML =
                "<p>No delivery rankings available.</p>";
            return;
        }

        ranked.forEach((restaurant, index) => {

            const item = document.createElement("div");

            item.className = "delivery-ranking-card";

            item.innerHTML = `
                <h3>#${index + 1} ${escapeHTML(
                    restaurant.name || restaurant.restaurant || "Restaurant"
                )}</h3>

                <p>Delivery time:
                    ${escapeHTML(
                        restaurant.delivery_time ||
                        restaurant.deliveryTime ||
                        "Not available"
                    )} min
                </p>

                <p>Delivery charge:
                    ₹${Number(
                        restaurant.delivery_charge ||
                        restaurant.deliveryCharge ||
                        0
                    )}
                </p>
            `;

            container.appendChild(item);
        });

    } catch (error) {

        console.error("Delivery ranking error:", error);

        container.innerHTML = `
            <p>Delivery ranking is unavailable.
            Please check the backend and C++ engine.</p>
        `;

    } finally {

        if (button) {
            button.disabled = false;
            button.textContent = "RANK DELIVERY";
        }
    }
}

// =========================================
// 44. DELIVERY RANKING BUTTON
// =========================================

document.getElementById("rankDeliveryBtn")
    ?.addEventListener("click", rankDeliveryOptions);

// =========================================
// 45. CLOSE MODALS ON BACKGROUND CLICK
// =========================================

[
    "authModal",
    "accountModal",
    "cartModal",
    "customModal"
].forEach(id => {

    const modal = document.getElementById(id);

    modal?.addEventListener("click", event => {

        if (event.target === modal) {
            modal.style.display = "none";
        }
    });
});

// =========================================
// 46. GLOBAL FUNCTION ACCESS
// =========================================

Object.assign(window, {

    loadFoods,
    applyFilters,
    getRecommendations,

    showDetails,
    closeModal,
    orderFood,

    addToCart,
    removeFromCart,
    updateCartQuantity,
    openCart,
    closeCart,
    checkoutCart,

    addToWishlist,
    removeFromWishlist,
    renderWishlist,

    applyCoupon,
    removeCoupon,

    openCustomization,
    closeCustomization,
    updateCustomizationPrice,
    addCustomizedFood,

    closeAuthModal,
    closeAccountModal,
    logoutUser,

    loadTodaysSpecials,
    addSpecialToCart,

    discoverByMood,
    discoverFoods,
    loadHiddenGems,

    rankDeliveryOptions
});

// =========================================
// 47. START NOM NOM
// =========================================

document.addEventListener("DOMContentLoaded", () => {

    updateAccountUI();

    renderCart();
    renderWishlist();

    loadFoods();

    console.log("🍔 Nom Nom Master Script Loaded!");
});

// END OF NOM NOM MASTER SCRIPT
async function applyCouponUI(location) {
    const isCart = location === "cart";

    const codeInput = document.getElementById(
        isCart ? "cartCouponCode" : "couponCode"
    );

    const messageElement = document.getElementById(
        isCart ? "cartCouponMessage" : "couponMessage"
    );

    const code = codeInput.value.trim();

    if (!code) {
        messageElement.textContent = "Please enter a coupon code.";
        return;
    }

    const subtotal = Number(
        document.getElementById("cartSubtotal")?.textContent || 0
    );

    const delivery = Number(
        document.getElementById("cartDelivery")?.textContent || 0
    );

    try {
        messageElement.textContent = "Applying coupon...";

        const response = await fetch("http://localhost:5000/apply-coupon", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                code: code,
                subtotal: subtotal,
                delivery: delivery
            })
        });

        const data = await response.json();

        if (!response.ok || data.success === false) {
            messageElement.textContent =
                data.message || "Unable to apply this coupon.";
            return;
        }

        localStorage.setItem("nomNomAppliedCoupon", JSON.stringify({
            code: code,
            result: data
        }));

        messageElement.textContent = "Coupon applied successfully!";

if (isCart) {
    const discount = Number(data.discount || 0);
    const newDelivery = Number(data.deliveryFee ?? delivery);
    const newTotal = Math.max(0, subtotal + newDelivery - discount);

    document.getElementById("cartDiscount").textContent =
        discount.toFixed(2);

    document.getElementById("cartDelivery").textContent =
        newDelivery.toFixed(2);

    document.getElementById("cartTotal").textContent =
        newTotal.toFixed(2);
}

    } catch (error) {
        console.error("Coupon error:", error);
        messageElement.textContent =
            "Could not connect to the server. Please try again.";
    }
}