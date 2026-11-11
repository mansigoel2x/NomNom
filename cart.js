// Get cart items from localStorage
let cart = JSON.parse(localStorage.getItem("nomNomCart")) || [];


// Display cart items
function displayCart() {

    const cartItems = document.getElementById("cartItems");
    const cartTotal = document.getElementById("cartTotal");

    cartItems.innerHTML = "";

    let total = 0;

    if (cart.length === 0) {
        cartItems.innerHTML = "<h3>Your cart is empty!</h3>";
        cartTotal.innerText = 0;
        return;
    }

    cart.forEach((item, index) => {

        total += Number(item.price) * (item.quantity || 1);

        cartItems.innerHTML += `
            <div class="cart-item">

                <h3>${item.name}</h3>

                <p>Price: ₹${item.price}</p>

                <p>Quantity: ${item.quantity || 1}</p>

                <button onclick="removeItem(${index})">
                    Remove
                </button>

            </div>
        `;
    });

    cartTotal.innerText = total;
}


// Remove item from cart
function removeItem(index) {

    cart.splice(index, 1);

    localStorage.setItem(
        "nomNomCart",
        JSON.stringify(cart)
    );

    displayCart();
}


// Checkout
function checkoutCart() {

    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    if (cart.length > 1) {
        alert("Currently, checkout supports one item at a time. Please keep only one item in your cart.");
        return;
    }

    let item = cart[0];

    localStorage.setItem(
        "nomNomOrder",
        JSON.stringify(item)
    );

    window.location.href = "order.html";
}


// Display cart when page loads
displayCart();