
const API_URL = "http://localhost:3000";

// Load all reviews
async function loadReviews() {

    const reviewsList = document.getElementById("reviewsList");

    try {

        const response = await fetch(`${API_URL}/reviews`);

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Could not load reviews");
        }

        if (data.reviews.length === 0) {
            reviewsList.innerHTML = "<p>No reviews yet. Be the first to review!</p>";
            return;
        }

        reviewsList.innerHTML = data.reviews.map(review => {

            const stars = "⭐".repeat(review.rating);

            return `
                <div class="review-card">

                    <h4>${escapeHTML(review.customer_name)}</h4>

                    <p>${stars}</p>

                    <p>${escapeHTML(review.review_text)}</p>

                    <small>
                        Food ID: ${review.food_id}
                    </small>

                </div>
            `;

        }).join("");

    } catch (error) {

        console.error(error);

        reviewsList.innerHTML =
            "<p>Unable to load reviews. Check your backend.</p>";

    }
}


// Prevent HTML injection in customer reviews
function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);

}


// Submit a review
document.getElementById("reviewForm").addEventListener(
    "submit",
    async function(event) {

        event.preventDefault();

        const customerName =
            document.getElementById("customerName").value.trim();

        const foodId =
            Number(document.getElementById("foodId").value);

        const rating =
            Number(document.getElementById("rating").value);

        const reviewText =
            document.getElementById("reviewText").value.trim();

        const message =
            document.getElementById("reviewMessage");

        if (!customerName || !reviewText ||
            !Number.isInteger(foodId) || foodId <= 0 ||
            !Number.isInteger(rating) || rating < 1 || rating > 5) {

            message.textContent = "Please enter valid review details.";
            return;
        }

        try {

            const response = await fetch(`${API_URL}/reviews`, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    customer_name: customerName,
                    food_id: foodId,
                    rating: rating,
                    review_text: reviewText
                })

            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Review submission failed");
            }

            message.textContent = "Review submitted successfully! ⭐";

            document.getElementById("reviewForm").reset();

            loadReviews();

        } catch (error) {

            console.error(error);

            message.textContent = error.message;

        }

    }
);


// Load reviews when page opens
loadReviews();
