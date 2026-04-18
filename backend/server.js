const express = require('express');
const cors = require('cors');

const { initializeDb, getDb } = require('./db');
const menuRepo = require('./repositories/menuRepository');
const tableRepo = require('./repositories/tableRepository');
const crmRepo = require('./repositories/crmRepository');
const orderRepo = require('./repositories/orderRepository');
const settingsRepo = require('./repositories/settingsRepository');
const inventoryRepo = require('./repositories/inventoryRepository');
const dashboardRepo = require('./repositories/dashboardRepository');
const financialRepo = require('./repositories/financialRepository');
const userRepo = require('./repositories/userRepository');

const app = express();
app.use(cors());
app.use(express.json());

// Boot Database and seed
getDb().then(async () => {
   await userRepo.seedRolesAndAdmin();
   await menuRepo.seedMenu();
   await tableRepo.seedTables();
   await inventoryRepo.seedInventory();
   console.log("Database seeded successfully.");
});

function standardizeError(error, message) {
    return { error, message };
}

// ==========================
// USER & STAFF API
// ==========================
app.get('/api/users', async (req, res) => {
    try {
        const users = await userRepo.getAllUsers();
        res.json(users);
    } catch (e) { res.status(500).json(standardizeError("error", e.message)); }
});

app.post('/api/auth/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        const user = await userRepo.loginUser(username, password);
        res.json(user);
    } catch (e) { res.status(401).json(standardizeError("error", e.message)); }
});

app.get('/api/roles', async (req, res) => {
    try {
        const roles = await userRepo.getAllRoles();
        res.json(roles);
    } catch (e) { res.status(500).json(standardizeError("error", e.message)); }
});

app.post('/api/users', async (req, res) => {
    try {
        const newUser = await userRepo.createUser(req.body);
        res.status(201).json(newUser);
    } catch (e) { res.status(400).json(standardizeError("error", e.message)); }
});

app.delete('/api/users/:id', async (req, res) => {
    try {
        await userRepo.deleteUser(req.params.id);
        res.status(204).send();
    } catch (e) { res.status(400).json(standardizeError("error", e.message)); }
});

// ==========================
// MENU API
// ==========================
app.get('/api/menu', async (req, res) => {
    try {
        const categories = await menuRepo.getAllCategories();
        const items = await menuRepo.getAllMenuItems();
        res.json({ categories, items });
    } catch (e) {
        res.status(500).json(standardizeError("DbError", e.message));
    }
});

app.post('/api/menu/categories', async (req, res) => {
    try {
        const id = await menuRepo.addCategory(req.body.name);
        res.status(201).json({ id, name: req.body.name });
    } catch (e) { res.status(500).json(standardizeError("error", e.message)); }
});

app.post('/api/menu-items', async (req, res) => {
    try {
        const id = await menuRepo.addMenuItem(req.body);
        res.status(201).json({ id, ...req.body });
    } catch (e) { res.status(500).json(standardizeError("error", e.message)); }
});

app.put('/api/menu-items/:id', async (req, res) => {
    try {
        await menuRepo.updateMenuItem(req.params.id, req.body);
        res.json({ success: true });
    } catch (e) { res.status(500).json(standardizeError("error", e.message)); }
});

// ==========================
// TABLES API
// ==========================
app.get('/api/tables', async (req, res) => {
    try {
        const tables = await tableRepo.getAllTables();
        res.json(tables);
    } catch (e) { res.status(500).json(standardizeError("error", e.message)); }
});

app.post('/api/tables', async (req, res) => {
    try {
        const newId = await tableRepo.addTable(req.body);
        const newTable = await tableRepo.getTableById(newId);
        res.status(201).json(newTable);
    } catch (e) { 
        res.status(400).json(standardizeError("error", e.message)); 
    }
});

app.put('/api/tables/:id', async (req, res) => {
    try {
        await tableRepo.updateTable(req.params.id, req.body);
        const updatedTable = await tableRepo.getTableById(req.params.id);
        res.status(200).json(updatedTable);
    } catch (e) { 
        res.status(400).json(standardizeError("error", e.message)); 
    }
});

app.delete('/api/tables/:id', async (req, res) => {
    try {
        await tableRepo.removeTable(req.params.id);
        res.status(204).send();
    } catch (e) { 
        if (e.code === 'CONFLICT') {
            res.status(409).json(standardizeError("conflict", e.message));
        } else {
            res.status(500).json(standardizeError("error", e.message)); 
        }
    }
});

app.patch('/api/tables/:id/status', async (req, res) => {
    try {
        await tableRepo.updateTableStatus(req.params.id, req.body.status);
        res.json({ success: true });
    } catch (e) { res.status(500).json(standardizeError("error", e.message)); }
});

app.patch('/api/tables/:id/seat', async (req, res) => {
    try {
        await tableRepo.seatGuests(req.params.id, req.body.guests_count);
        res.json({ success: true });
    } catch (e) { res.status(500).json(standardizeError("error", e.message)); }
});

// ==========================
// KDS & ORDERS API
// ==========================
app.get('/api/orders', async (req, res) => {
    try {
        const orders = await orderRepo.getAllOrders(req.query.baseDate, req.query.endDate);
        res.json(orders);
    } catch (e) { res.status(500).json(standardizeError("error", e.message)); }
});

app.post('/api/orders', async (req, res) => {
    try {
        const order = await orderRepo.createOrder(req.body);
        res.status(201).json(order);
    } catch (e) { res.status(500).json(standardizeError("error", e.message)); }
});

app.patch('/api/orders/:id/status', async (req, res) => {
    try {
        const order = await orderRepo.updateOrderStatus(req.params.id, req.body.status);
        res.json(order);
    } catch (e) { res.status(500).json(standardizeError("error", e.message)); }
});

app.patch('/api/orders/:id/hold', async (req, res) => {
    try {
        const order = await orderRepo.toggleHold(req.params.id, req.body.isHeld);
        res.json(order);
    } catch (e) { res.status(500).json(standardizeError("error", e.message)); }
});

app.patch('/api/orders/:id/priority', async (req, res) => {
    try {
        const order = await orderRepo.togglePriority(req.params.id, req.body.isPriority);
        res.json(order);
    } catch (e) { res.status(500).json(standardizeError("error", e.message)); }
});

// ==========================
// CRM API (Waitlist & Res)
// ==========================
app.get('/api/waitlist', async (req, res) => {
    try {
        const waitlist = await crmRepo.getWaitlist();
        res.json(waitlist);
    } catch (e) { res.status(500).json(standardizeError("error", e.message)); }
});

app.post('/api/waitlist', async (req, res) => {
    try {
        const id = await crmRepo.addWaitlistEntry(req.body);
        res.status(201).json({ id, ...req.body });
    } catch (e) { res.status(500).json(standardizeError("error", e.message)); }
});

app.delete('/api/waitlist/:id', async (req, res) => {
    try {
        await crmRepo.removeWaitlistEntry(req.params.id);
        res.json({ success: true });
    } catch (e) { res.status(500).json(standardizeError("error", e.message)); }
});

app.get('/api/reservations', async (req, res) => {
    try {
        const resList = await crmRepo.getReservations();
        res.json(resList);
    } catch (e) { res.status(500).json(standardizeError("error", e.message)); }
});

app.post('/api/reservations', async (req, res) => {
    try {
        const id = await crmRepo.addReservation(req.body);
        res.status(201).json({ id, ...req.body });
    } catch (e) { res.status(500).json(standardizeError("error", e.message)); }
});

app.patch('/api/reservations/:id/status', async (req, res) => {
    try {
        await crmRepo.updateReservationStatus(req.params.id, req.body.status);
        res.json({ success: true });
    } catch (e) { res.status(500).json(standardizeError("error", e.message)); }
});

// ==========================
// ADMIN & REPORTS API
// ==========================
app.get('/api/settings', async (req, res) => {
    try {
        const settings = await settingsRepo.getSettings();
        res.json(settings);
    } catch (e) { res.status(500).json(standardizeError("error", e.message)); }
});

app.put('/api/settings', async (req, res) => {
    try {
        const settings = await settingsRepo.updateSettings(req.body);
        res.json(settings);
    } catch (e) { res.status(500).json(standardizeError("error", e.message)); }
});

app.get('/api/inventory', async (req, res) => {
    try {
        const items = await inventoryRepo.getInventoryItems();
        res.json(items);
    } catch (e) { res.status(500).json(standardizeError("error", e.message)); }
});

app.post('/api/inventory/items', async (req, res) => {
    try {
        const id = await inventoryRepo.addInventoryItem(req.body);
        res.status(201).json({ id, ...req.body });
    } catch (e) { res.status(500).json(standardizeError("error", e.message)); }
});

app.get('/api/inventory/logs', async (req, res) => {
    try {
        const logs = await inventoryRepo.getInventoryLogs(req.query.itemId, req.query.startDate, req.query.endDate);
        res.json(logs);
    } catch (e) { res.status(500).json(standardizeError("error", e.message)); }
});

app.post('/api/inventory/logs', async (req, res) => {
    try {
        const logId = await inventoryRepo.addInventoryLog(req.body);
        res.status(201).json({ id: logId, ...req.body });
    } catch (e) { res.status(500).json(standardizeError("error", e.message)); }
});

app.get('/api/reports/dashboard', async (req, res) => {
    try {
        const stats = await dashboardRepo.getDashboardSummary(req.query.range, req.query.baseDate, req.query.endDate);
        res.json(stats);
    } catch (e) { res.status(500).json(standardizeError("error", e.message)); }
});

app.get('/api/reports/ledger', async (req, res) => {
    try {
        const ledger = await financialRepo.getSalesLedger(req.query.range, req.query.baseDate, req.query.endDate);
        res.json(ledger);
    } catch (e) { res.status(500).json(standardizeError("error", e.message)); }
});

// Start Server
if (require.main === module) {
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
        console.log(`Backend CRM API listening on port ${PORT}`);
    });
}

module.exports = app;
