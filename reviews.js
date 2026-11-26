
const API_BASE = "http://localhost:5000";

// =====================================
// LOAD CUSTOMER REVIEWS
// =====================================

async function loadReviews() {

    const reviewsList = document.getElementById("reviewsList");

    if (!reviewsList) {
        console.error("Reviews section not found!");
        return;
    }

    try {

        const response = await fetch(`${API_BASE}/reviews`);
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Could not load reviews");
        }

        if (data.reviews.length === 0) {

            reviewsList.innerHTML =
                "<p>No reviews yet. Be the first to review!</p>";

            return;
        }

        reviewsList.innerHTML = data.reviews.map(review => `
            <div class="review-card">
                <h4>${escapeHTML(review.customer_name)}</h4>
                <p>${"⭐".repeat(Number(review.rating))}</p>
                <p>${escapeHTML(review.review_text)}</p>
                <small>Food ID: ${escapeHTML(review.food_id)}</small>
            </div>
        `).join("");

    }

    catch (error) {

        console.error("Reviews loading error:", error);

        reviewsList.textContent =
            "Unable to load reviews. Please try again.";

    }
}


// =====================================
// SAFE HTML TEXT
// =====================================

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);

}


// =====================================
// SUBMIT CUSTOMER REVIEW
// =====================================

const reviewForm = document.getElementById("reviewForm");

if (reviewForm) {

    reviewForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const message = document.getElementById("reviewMessage");

        const review = {

            customer_name: document.getElementById("customerName").value.trim(),

            food_id: Number(document.getElementById("foodId").value),

            rating: Number(document.getElementById("rating").value),

            review_text: document.getElementById("reviewText").value.trim()

        };

        if (
            !review.customer_name ||
            !review.food_id ||
            !review.rating ||
            !review.review_text
        ) {

            message.textContent = "Please fill in all fields.";
            return;

        }

        message.textContent = "Submitting your review...";

        try {

            const response = await fetch(`${API_BASE}/reviews`, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(review)

            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Review submission failed");
            }

            message.textContent =
                "Your review was submitted successfully!";

            reviewForm.reset();

            loadReviews();

        }

        catch (error) {

            console.error("Review submission error:", error);

            message.textContent = error.message;

        }

    });

}


// =====================================
// LOAD REVIEWS WHEN PAGE OPENS
// =====================================
console.log("REVIEWS JS FILE LOADED");
loadReviews();
