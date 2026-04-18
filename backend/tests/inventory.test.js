const request = require('supertest');
const app = require('../server');

describe('Inventory API Constraints', () => {
    let testItemId;

    test('Should seed inventory successfully', async () => {
        // Assume default seeds placed by server async boot
        // Wait a small moment for boot-seeds if necessary
        await new Promise(r => setTimeout(r, 500));
        
        const res = await request(app).get('/api/inventory');
        expect(res.status).toBe(200);
        expect(res.body.length).toBeGreaterThan(0);
        
        testItemId = res.body[0].id; // Grabbing 'Angus Beef Patties' or any row
        expect(testItemId).toBeDefined();
    });

    test('Should correctly subtract from inventory via WASTAGE type', async () => {
        const itemBefore = (await request(app).get('/api/inventory')).body.find(i => i.id === testItemId);
        
        const res = await request(app)
            .post('/api/inventory/logs')
            .send({
                itemId: testItemId,
                type: 'WASTAGE',
                qty: 2,
                note: 'Spoiled meat test'
            });
            
        expect(res.status).toBe(201);
        
        const itemAfter = (await request(app).get('/api/inventory')).body.find(i => i.id === testItemId);
        expect(itemAfter.quantity).toBe(itemBefore.quantity - 2);
    });

    test('Should throw database invariant exception when quantity falls below 0', async () => {
        const itemBefore = (await request(app).get('/api/inventory')).body.find(i => i.id === testItemId);
        
        const res = await request(app)
            .post('/api/inventory/logs')
            .send({
                itemId: testItemId,
                type: 'CONSUMPTION',
                qty: itemBefore.quantity + 10, // Purposely overdrawing
                note: 'Overdraw test'
            });
            
        // Assuming constraint catches it inside atomic transaction
        expect(res.status).toBe(500);
        expect(res.body.error).toBeDefined();
        
        // Assert rollback protected the master row
        const itemAfterFailed = (await request(app).get('/api/inventory')).body.find(i => i.id === testItemId);
        expect(itemAfterFailed.quantity).toBe(itemBefore.quantity);
    });
});
