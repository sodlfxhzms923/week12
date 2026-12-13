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

    getSubtotal() {
        let total = 0;

        for (const item of this.items) {
            total += item.price * item.quantity;
        }

        return total;
    }
}

module.exports = Cart;
