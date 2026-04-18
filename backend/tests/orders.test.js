const request = require('supertest');
const app = require('../server');

describe('Orders API Mathematics & Integration', () => {
    
    test('Should calculate grand_total natively during checkout flow', async () => {
        // Wait a small moment for boot-seeds if necessary
        await new Promise(r => setTimeout(r, 500));
        
        // Let's grab a dummy table and a dummy menu item
        const tablesRes = await request(app).get('/api/tables');
        const menuRes = await request(app).get('/api/menu');
        
        const table = tablesRes.body[0];
        const item = menuRes.body.items[0];
        
        const orderPayload = {
            displayId: '#TEST-100',
            orderType: 'Dine-In',
            tableId: table.id,
            status: 'new',
            items: [
                { id: item.id, quantity: 2, price: item.price, notes: '' }
            ],
            subtotal: item.price * 2,
            taxTotal: (item.price * 2) * 0.1,
            grandTotal: (item.price * 2) * 1.1 
        };

        const res = await request(app)
            .post('/api/orders')
            .send(orderPayload);
            
        expect(res.status).toBe(201);
        expect(res.body.grand_total).toBeCloseTo(orderPayload.grandTotal);
        expect(res.body.status).toBe('new');
        
        // Assert bonding table integration (items stored)
        const allOrders = await request(app).get('/api/orders');
        const myOrder = allOrders.body.find(o => o.id === res.body.id);
        
        expect(myOrder).toBeDefined();
        expect(myOrder.items.length).toBe(1);
        expect(myOrder.items[0].quantity).toBe(2);
    });

    test('Should reflect completed transactions inside Dashboard Aggregations natively', async () => {
        // First get current aggregation
        let reportsRes = await request(app).get('/api/reports/dashboard?range=Today');
        const initialCount = reportsRes.body.ordersCount || 0;
        
        // Complete the order from the previous test
        const allOrders = await request(app).get('/api/orders');
        const latestOrder = allOrders.body.find(o => o.display_id === '#TEST-100');
        
        await request(app)
            .patch(`/api/orders/${latestOrder.id}/status`)
            .send({ status: 'completed' });
            
        // Re-fetch dashboard
        reportsRes = await request(app).get('/api/reports/dashboard?range=Today');
        const newCount = reportsRes.body.ordersCount || 0;
        
        expect(newCount).toBe(initialCount + 1);
    });
});
