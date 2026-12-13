const Cart = require('../src/cart');

describe('Shopping Cart', () => {
    let cart;

    beforeEach(() => {
        cart = new Cart();
    });

    test('New cart is empty', () => {
        expect(cart.items).toEqual([]);
    });

    describe('Add product', () => {
        test('Adds a product to the cart', () => {
            cart.addItem('book', 15000, 2);

            expect(cart.items).toEqual([
                {
                    id: 'book',
                    price: 15000,
                    quantity: 2
                }
            ]);
        });

        test('Combines quantities of duplicate products', () => {
            cart.addItem('book', 15000, 2);
            cart.addItem('book', 15000, 3);

            expect(cart.items).toHaveLength(1);
            expect(cart.items[0].quantity).toBe(5);
        });

        test('Rejects negative prices', () => {
            expect(() => {
                cart.addItem('book', -1000, 1);
            }).toThrow();
        });

        test('Rejects invalid quantities', () => {
            expect(() => {
                cart.addItem('book', 15000, 0);
            }).toThrow();

            expect(() => {
                cart.addItem('book', 15000, 1.5);
            }).toThrow();
        });
    });
});
