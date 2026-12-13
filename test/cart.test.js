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

    describe('Update quantity', () => {
        test('Updates product quantity', () => {
            cart.addItem('book', 15000, 2);

            cart.updateQuantity('book', 5);

            expect(cart.items[0].quantity).toBe(5);
        });

        test('Preserves other product quantities', () => {
            cart.addItem('book', 15000, 2);
            cart.addItem('pen', 1000, 3);

            cart.updateQuantity('book', 4);

            expect(cart.items[0].quantity).toBe(4);
            expect(cart.items[1].quantity).toBe(3);
        });

        test('Rejects invalid updated quantities', () => {
            cart.addItem('book', 15000, 2);

            for (const quantity of [0, -1, 1.5]) {
                expect(() => {
                    cart.updateQuantity('book', quantity);
                }).toThrow('Invalid quantity');
            }

            expect(cart.items[0].quantity).toBe(2);
        });

        test('Rejects update of nonexistent product', () => {
            expect(() => {
                cart.updateQuantity('unknown', 3);
            }).toThrow('Product not found');
        });
    });

    describe('Calculate subtotal', () => {
        test('Returns zero for an empty cart', () => {
            expect(cart.getSubtotal()).toBe(0);
        });

        test('Calculates subtotal for one product', () => {
            cart.addItem('book', 15000, 2);

            expect(cart.getSubtotal()).toBe(30000);
        });

        test('Calculates subtotal for multiple products', () => {
            cart.addItem('book', 15000, 2);
            cart.addItem('pen', 1000, 3);

            expect(cart.getSubtotal()).toBe(33000);
        });

        test('Recalculates subtotal after quantity update', () => {
            cart.addItem('book', 15000, 2);
            cart.updateQuantity('book', 4);

            expect(cart.getSubtotal()).toBe(60000);
        });

        test('Recalculates subtotal after product removal', () => {
            cart.addItem('book', 15000, 2);
            cart.addItem('pen', 1000, 3);

            cart.removeItem('book');

            expect(cart.getSubtotal()).toBe(3000);
        });
    });

    describe('Apply discount', () => {
        test('Applies a ten percent discount', () => {
            cart.addItem('book', 15000, 2);

            expect(cart.getDiscountedTotal(10)).toBe(27000);
        });

        test('Preserves subtotal with zero discount', () => {
            cart.addItem('book', 15000, 2);

            expect(cart.getDiscountedTotal(0)).toBe(30000);
        });

        test('Returns zero with full discount', () => {
            cart.addItem('book', 15000, 2);

            expect(cart.getDiscountedTotal(100)).toBe(0);
        });

        test('Returns zero for an empty cart', () => {
            expect(cart.getDiscountedTotal(10)).toBe(0);
        });

        test('Rejects invalid discount rates', () => {
            for (const rate of [-1, 101, NaN, Infinity, '10']) {
                expect(() => {
                    cart.getDiscountedTotal(rate);
                }).toThrow('Invalid discount rate');
            }
        });

        test('Rounds discounted total to the nearest won', () => {
            cart.addItem('pen', 999, 1);

            expect(cart.getDiscountedTotal(10)).toBe(899);
        });

        test('Discount does not modify original subtotal', () => {
            cart.addItem('book', 15000, 2);

            cart.getDiscountedTotal(10);

            expect(cart.getSubtotal()).toBe(30000);
        });
    });

    describe('Calculate shipping and final total', () => {
        test('Returns zero shipping for an empty cart', () => {
            expect(cart.getShippingFee()).toBe(0);
        });

        test('Charges standard shipping below threshold', () => {
            cart.addItem('book', 15000, 2);

            expect(cart.getShippingFee()).toBe(3000);
        });

        test('Charges shipping just below free shipping threshold', () => {
            cart.addItem('product', 49999, 1);

            expect(cart.getShippingFee()).toBe(3000);
        });

        test('Provides free shipping at exact threshold', () => {
            cart.addItem('product', 50000, 1);

            expect(cart.getShippingFee()).toBe(0);
        });

        test('Provides free shipping above threshold', () => {
            cart.addItem('book', 15000, 4);

            expect(cart.getShippingFee()).toBe(0);
        });

        test('Recalculates shipping after quantity update', () => {
            cart.addItem('book', 15000, 4);

            expect(cart.getShippingFee()).toBe(0);

            cart.updateQuantity('book', 2);

            expect(cart.getShippingFee()).toBe(3000);
        });

        test('Calculates final total with discount and shipping', () => {
            cart.addItem('book', 15000, 2);

            expect(cart.getFinalTotal(10)).toBe(30000);
        });

        test('Uses subtotal before discount for free shipping', () => {
            cart.addItem('product', 50000, 1);

            expect(cart.getFinalTotal(20)).toBe(40000);
        });

        test('Calculates final total without discount', () => {
            cart.addItem('book', 15000, 2);

            expect(cart.getFinalTotal()).toBe(33000);
        });

        test('Returns zero final total for an empty cart', () => {
            expect(cart.getFinalTotal()).toBe(0);
        });

        test('Rejects invalid discount in final total', () => {
            expect(() => {
                cart.getFinalTotal(101);
            }).toThrow('Invalid discount rate');
        });
    });
});
