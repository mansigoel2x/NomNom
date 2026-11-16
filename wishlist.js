
// Get wishlist from localStorage
let wishlist = JSON.parse(
    localStorage.getItem("nomNomWishlist")
) || [];


// Display wishlist items
function displayWishlist() {

    const wishlistItems =
        document.getElementById("wishlistItems");

    wishlistItems.innerHTML = "";

    // Check if wishlist is empty
    if (wishlist.length === 0) {

        wishlistItems.innerHTML = `
            <h3>Your wishlist is empty!</h3>
            <p>Add your favourite food items here.</p>
        `;

        return;
    }

    // Display each food item
    wishlist.forEach((food, index) => {

        wishlistItems.innerHTML += `

            <div class="wishlist-item">

                <h3>${food.name}</h3>

                <p>Price: ₹${food.price}</p>

                <button onclick="removeFromWishlist(${index})">
                    Remove ❤️
                </button>

            </div>

        `;
    });
}


// Remove food from wishlist
function removeFromWishlist(index) {

    wishlist.splice(index, 1);

    localStorage.setItem(
        "nomNomWishlist",
        JSON.stringify(wishlist)
    );

    displayWishlist();
}


// Display wishlist when page loads
displayWishlist();
