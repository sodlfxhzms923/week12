const Cart = require('../src/cart');

describe('Shopping Cart', () => {
    let cart;

    beforeEach(() => {
        cart = new Cart();
    });

    test('New cart is empty', () => {
        expect(cart.items).toEqual([]);
    });
});
