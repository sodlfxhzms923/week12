const Cart = require('../src/cart');

describe('Legacy cart regression tests', () => {
    let cart;

    beforeEach(() => {
        cart = new Cart();
    });

    test('Duplicate product preserves original price', () => {
        cart.addItem('book', 15000, 1);
        cart.addItem('book', 20000, 2);

        expect(cart.items).toEqual([
            {
                id: 'book',
                price: 15000,
                quantity: 3
            }
        ]);

        expect(cart.getSubtotal()).toBe(45000);
    });

    test('Rejects non-finite and non-numeric prices', () => {
        for (const price of [NaN, Infinity, '15000']) {
            expect(() => {
                cart.addItem('book', price, 1);
            }).toThrow('Invalid price');
        }

        expect(cart.items).toEqual([]);
    });

    test('Zero-price product still requires shipping', () => {
        cart.addItem('gift', 0, 1);

        expect(cart.getSubtotal()).toBe(0);
        expect(cart.getShippingFee()).toBe(3000);
        expect(cart.getFinalTotal()).toBe(3000);
    });

    test('Invalid duplicate addition preserves cart state', () => {
        cart.addItem('book', 15000, 2);

        expect(() => {
            cart.addItem('book', 15000, -1);
        }).toThrow('Invalid quantity');

        expect(cart.items[0].quantity).toBe(2);
        expect(cart.getSubtotal()).toBe(30000);
    });

    test('Removing the last product resets all totals', () => {
        cart.addItem('book', 15000, 2);
        cart.removeItem('book');

        expect(cart.items).toEqual([]);
        expect(cart.getSubtotal()).toBe(0);
        expect(cart.getShippingFee()).toBe(0);
        expect(cart.getFinalTotal()).toBe(0);
    });

    test('Supports fractional discount rates', () => {
        cart.addItem('product', 50000, 1);

        expect(cart.getDiscountedTotal(12.5))
            .toBe(43750);

        expect(cart.getFinalTotal(12.5))
            .toBe(43750);
    });

    test('Failed operations preserve existing products', () => {
        cart.addItem('book', 15000, 2);

        expect(() => {
            cart.removeItem('unknown');
        }).toThrow('Product not found');

        expect(() => {
            cart.updateQuantity('unknown', 3);
        }).toThrow('Product not found');

        expect(cart.items).toEqual([
            {
                id: 'book',
                price: 15000,
                quantity: 2
            }
        ]);
    });

    test('Repeated checkout does not mutate cart state', () => {
        cart.addItem('book', 15000, 2);
        cart.addItem('pen', 1000, 3);

        const originalItems = JSON.stringify(cart.items);

        for (let i = 0; i < 5; i++) {
            expect(cart.getFinalTotal(10))
                .toBe(32700);
        }

        expect(JSON.stringify(cart.items))
            .toBe(originalItems);

        expect(cart.getSubtotal()).toBe(33000);
    });
});
