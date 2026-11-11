// Function to track order

function trackOrder() {

    // Get order ID entered by customer
    let orderId = document.getElementById("orderId").value;

    let result = document.getElementById("trackingResult");

    // Check if order ID is empty
    if (orderId === "") {

        result.innerHTML = "<p>Please enter your Order ID!</p>";

        return;
    }

    // Display tracking information
    result.innerHTML = `

        <div class="tracking-status">

            <h3>Order ID: ${orderId}</h3>

            <h3>Your Order Status</h3>

            <div class="status-step">
                <span>✓</span>
                <p>Order Placed</p>
            </div>

            <div class="status-step">
                <span>✓</span>
                <p>Order Confirmed</p>
            </div>

            <div class="status-step">
                <span>⏳</span>
                <p>Preparing Your Food</p>
            </div>

            <div class="status-step">
                <span>○</span>
                <p>Out for Delivery</p>
            </div>

            <div class="status-step">
                <span>○</span>
                <p>Delivered</p>
            </div>

        </div>

    `;
}