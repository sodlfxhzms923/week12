const FREE_SHIPPING_THRESHOLD = 50000;
const STANDARD_SHIPPING_FEE = 3000;

class Cart {
    constructor() {
        this.items = [];
    }

    validatePrice(price) {
        if (!Number.isFinite(price) || price < 0) {
            throw new Error('Invalid price');
        }
    }

    validateQuantity(quantity) {
        if (!Number.isInteger(quantity) || quantity <= 0) {
            throw new Error('Invalid quantity');
        }
    }

    validateDiscountRate(rate) {
        if (!Number.isFinite(rate) ||
            rate < 0 || rate > 100) {
            throw new Error('Invalid discount rate');
        }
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
        return this.getSubtotal() >=
            FREE_SHIPPING_THRESHOLD;
    }

    getShippingFee() {
        if (this.isEmpty() ||
            this.qualifiesForFreeShipping()) {
            return 0;
        }

        return STANDARD_SHIPPING_FEE;
    }

    getFinalTotal(rate = 0) {
        return this.getDiscountedTotal(rate) +
            this.getShippingFee();
    }
}

module.exports = Cart;
