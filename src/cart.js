class Cart {
    constructor() {
        this.items = [];
    }

    addItem(id, price, quantity) {
        if (!Number.isFinite(price) || price < 0) {
            throw new Error('Invalid price');
        }

        if (!Number.isInteger(quantity) || quantity <= 0) {
            throw new Error('Invalid quantity');
        }

        const existingItem = this.items.find(
            item => item.id === id
        );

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
}

module.exports = Cart;
