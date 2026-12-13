function validatePrice(price) {
    if (!Number.isFinite(price) || price < 0) {
        throw new Error('Invalid price');
    }
}

function validateQuantity(quantity) {
    if (!Number.isInteger(quantity) || quantity <= 0) {
        throw new Error('Invalid quantity');
    }
}

function validateDiscountRate(rate) {
    if (!Number.isFinite(rate) ||
        rate < 0 || rate > 100) {
        throw new Error('Invalid discount rate');
    }
}

module.exports = {
    validatePrice,
    validateQuantity,
    validateDiscountRate
};
