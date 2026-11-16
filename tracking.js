
const API_BASE = "http://localhost:5000";

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

async function trackOrder() {

    const orderId = document.getElementById("orderId").value.trim();
    const result = document.getElementById("trackingResult");

    const token = localStorage.getItem("nomNomToken");

    if (!orderId || !/^[1-9]\d*$/.test(orderId)) {
        result.innerHTML = "<p>Please enter a valid order ID.</p>";
        return;
    }

    if (!token) {
        result.innerHTML = `
            <p>Please log in to track your order.</p>
            <a href="index.html">Go to Login</a>
        `;
        return;
    }

    result.innerHTML = "<p>Checking your order...</p>";

    try {

        const response = await fetch(
            `${API_BASE}/orders/${encodeURIComponent(orderId)}`,
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
            result.innerHTML = `
                <p>${escapeHTML(data.message || "Order not found.")}</p>
            `;
            return;
        }

        const order = data.order;

        result.innerHTML = `
            <div class="tracking-card">

                <h3>Order #${escapeHTML(order.order_id)}</h3>

                <p><strong>Food:</strong>
                    ${escapeHTML(order.food_name)}</p>

                <p><strong>Restaurant:</strong>
                    ${escapeHTML(order.restaurant)}</p>

                <p><strong>Quantity:</strong>
                    ${escapeHTML(order.quantity)}</p>

                <p><strong>Total:</strong>
                    ₹${escapeHTML(order.total)}</p>

                <p><strong>Estimated delivery:</strong>
                    ${escapeHTML(order.delivery_time)}</p>

                <h3>Status: ${escapeHTML(order.order_status)}</h3>

            </div>
        `;

    } catch (error) {

        console.error("Tracking error:", error);

        result.innerHTML = `
            <p>Unable to connect to the server. Please try again.</p>
        `;
    }
}
