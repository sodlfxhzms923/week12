const validators = require('./validators');
const shipping = require('./shipping');

class Cart {
    constructor() {
        this.items = [];
    }

    validatePrice(price) {
        validators.validatePrice(price);
    }

    validateQuantity(quantity) {
        validators.validateQuantity(quantity);
    }

    validateDiscountRate(rate) {
        validators.validateDiscountRate(rate);
    }

    findItem(id) {
        return this.items.find(item => item.id === id);
    }

    requireItemIndex(id) {
        const index = this.items.findIndex(
            item => item.id === id
        );

        if (index === -1) {
            throw new Error('Product not found');
        }

        return index;
    }

    requireItem(id) {
        return this.items[this.requireItemIndex(id)];
    }

    addItem(id, price, quantity) {
        this.validatePrice(price);
        this.validateQuantity(quantity);

        const existingItem = this.findItem(id);

        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            this.items.push({
                id,
                price,
                quantity
            });
        }
    }

    removeItem(id) {
        const index = this.requireItemIndex(id);

        this.items.splice(index, 1);
    }

    updateQuantity(id, quantity) {
        this.validateQuantity(quantity);

        const item = this.requireItem(id);

        item.quantity = quantity;
    }

    getItemTotal(item) {
        return item.price * item.quantity;
    }

    getSubtotal() {
        return this.items.reduce(
            (total, item) => total + this.getItemTotal(item),
            0
        );
    }

    getDiscountedTotal(rate) {
        this.validateDiscountRate(rate);

        return Math.round(
            this.getSubtotal() * (1 - rate / 100)
        );
    }

    isEmpty() {
        return this.items.length === 0;
    }

    qualifiesForFreeShipping() {
        return shipping.qualifiesForFreeShipping(
            this.getSubtotal()
        );
    }

    getShippingFee() {
        return shipping.calculateShippingFee(
            this.isEmpty(),
            this.getSubtotal()
        );
    }

    getFinalTotal(rate = 0) {
        return this.getDiscountedTotal(rate) +
            this.getShippingFee();
    }
}

module.exports = Cart;
