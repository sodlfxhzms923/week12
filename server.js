const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const Cart = require('./src/cart');

const cart = new Cart();

const PORT = process.env.PORT || 3000;

const products = {
    book: 15000,
    pen: 1000,
    note: 3000
};

let discountRate = 0;

function getCartState() {
    return {
        items: cart.items,
        subtotal: cart.getSubtotal(),
        discountRate,
        discountedTotal:
            cart.getDiscountedTotal(discountRate),
        shippingFee: cart.getShippingFee(),
        finalTotal: cart.getFinalTotal(discountRate)
    };
}

function json(res, data, status = 200) {
    res.writeHead(status, {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store'
    });

    res.end(JSON.stringify(data));
}

const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');

    if (url.pathname === '/' && req.method === 'GET') {
        res.writeHead(200, {
            'Content-Type': 'text/html; charset=utf-8'
        });

        return res.end(fs.readFileSync(
            path.join(__dirname, 'public', 'index.html')
        ));
    }

    if (url.pathname === '/api/health') {
        return json(res, { status: 'healthy' });
    }

    if (url.pathname === '/api/cart') {
        if (req.method === 'GET') {
            return json(res, getCartState());
        }

        if (req.method === 'POST') {
            try {
                let body = '';

                for await (const chunk of req) {
                    body += chunk;

                    if (Buffer.byteLength(body) > 4096) {
                        return json(res, {
                            error: 'Payload too large'
                        }, 413);
                    }
                }

                const data = JSON.parse(body);

                switch (data.action) {
                    case 'add':
                        if (!Object.hasOwn(products, data.id)) {
                            throw new Error('Invalid product');
                        }

                        cart.addItem(
                            data.id,
                            products[data.id],
                            data.quantity
                        );
                        break;

                    case 'remove':
                        cart.removeItem(data.id);
                        break;

                    case 'update':
                        cart.updateQuantity(
                            data.id,
                            data.quantity
                        );
                        break;

                    case 'discount':
                        cart.getDiscountedTotal(data.rate);
                        discountRate = data.rate;
                        break;

                    default:
                        throw new Error('Invalid action');
                }

                return json(res, getCartState());

            } catch (error) {
                return json(res, {
                    error: error.message
                }, 400);
            }
        }
    }

    res.writeHead(404);
    res.end('Not Found');
});

server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
});
