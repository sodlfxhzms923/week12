const FREE_SHIPPING_THRESHOLD = 50000;
const STANDARD_SHIPPING_FEE = 3000;

function qualifiesForFreeShipping(subtotal) {
    return subtotal >= FREE_SHIPPING_THRESHOLD;
}

function calculateShippingFee(isEmpty, subtotal) {
    if (isEmpty || qualifiesForFreeShipping(subtotal)) {
        return 0;
    }

    return STANDARD_SHIPPING_FEE;
}

module.exports = {
    qualifiesForFreeShipping,
    calculateShippingFee
};
