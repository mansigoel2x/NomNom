
const coupons = {
    NOMNOM10: {
        type: "percentage",
        value: 10,
        minOrder: 200
    },

    FIRST50: {
        type: "flat",
        value: 50,
        minOrder: 300
    },

    FREEDEL: {
        type: "delivery",
        value: 0,
        minOrder: 150
    }
};

function applyCoupon(code, subtotal, delivery) {
    const coupon = coupons[code.toUpperCase()];

    if (!coupon) {
        return {
            success: false,
            message: "Invalid coupon"
        };
    }

    if (subtotal < coupon.minOrder) {
        return {
            success: false,
            message: `Minimum order ₹${coupon.minOrder}`
        };
    }

    let discount = 0;
    let deliveryFee = delivery;

    if (coupon.type === "percentage") {
        discount = subtotal * coupon.value / 100;
    }

    if (coupon.type === "flat") {
        discount = Math.min(coupon.value, subtotal);
    }

    if (coupon.type === "delivery") {
        deliveryFee = 0;
    }

    return {
        success: true,
        discount,
        deliveryFee
    };
}

module.exports = { applyCoupon };
