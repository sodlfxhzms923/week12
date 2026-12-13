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
            }).toThrow('Invalid price');
        });

        test('Rejects invalid quantities', () => {
            expect(() => {
                cart.addItem('book', 15000, 0);
            }).toThrow('Invalid quantity');

            expect(() => {
                cart.addItem('book', 15000, 1.5);
            }).toThrow('Invalid quantity');
        });
    });

    describe('Remove product', () => {
        test('Removes an existing product', () => {
            cart.addItem('book', 15000, 2);
            cart.removeItem('book');

            expect(cart.items).toEqual([]);
        });

        test('Preserves other products', () => {
            cart.addItem('book', 15000, 2);
            cart.addItem('pen', 1000, 3);

            cart.removeItem('book');

            expect(cart.items).toEqual([
                {
                    id: 'pen',
                    price: 1000,
                    quantity: 3
                }
            ]);
        });

        test('Rejects removal of nonexistent product', () => {
            expect(() => {
                cart.removeItem('unknown');
            }).toThrow('Product not found');
        });
    });
});
