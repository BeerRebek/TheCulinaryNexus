const { getDb } = require('../db');
const crypto = require('crypto');

function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

async function seedRolesAndAdmin() {
  const db = await getDb();
  
  // Seed physical roles
  const rolesCount = await db.get('SELECT COUNT(*) as c FROM roles');
  if (rolesCount.c === 0) {
    await db.run('INSERT INTO roles (id, name) VALUES ("admin", "Administrator")');
    await db.run('INSERT INTO roles (id, name) VALUES ("manager", "Manager")');
    await db.run('INSERT INTO roles (id, name) VALUES ("chef", "Kitchen Chef")');
    await db.run('INSERT INTO roles (id, name) VALUES ("waiter", "Waitstaff")');
  }

  // Seed default admin
  const usersCount = await db.get('SELECT COUNT(*) as c FROM users');
  if (usersCount.c === 0) {
    const adminHash = hashPassword('admin123'); // Default password
    await db.run(
      'INSERT INTO users (id, username, password_hash, role_id, is_active, name) VALUES (?, ?, ?, ?, ?, ?)',
      ['u_admin', 'admin', adminHash, 'admin', 1, 'System Administrator']
    );
  }
}

async function getAllRoles() {
  const db = await getDb();
  return db.all('SELECT * FROM roles');
}

async function getAllUsers() {
  const db = await getDb();
  return db.all(`
    SELECT u.id, u.username, u.name, u.role_id, r.name as role_name, u.is_active 
    FROM users u 
    JOIN roles r ON u.role_id = r.id
  `);
}

async function createUser(data) {
  if (!data.username || !data.password || !data.role_id || !data.name) {
    throw new Error("Missing required user fields.");
  }

  const db = await getDb();
  
  // Check for uniqueness
  const existing = await db.get('SELECT id FROM users WHERE username = ?', [data.username]);
  if (existing) throw new Error("Username already exists!");

  const newId = 'u_' + Date.now();
  const pwdHash = hashPassword(data.password);

  await db.run(
    'INSERT INTO users (id, username, password_hash, role_id, is_active, name) VALUES (?, ?, ?, ?, ?, ?)',
    [newId, data.username, pwdHash, data.role_id, 1, data.name]
  );
  
  return await db.get(`
    SELECT u.id, u.username, u.name, u.role_id, r.name as role_name, u.is_active 
    FROM users u 
    JOIN roles r ON u.role_id = r.id 
    WHERE u.id = ?`, 
  [newId]);
}

async function deleteUser(id) {
  const db = await getDb();
  
  // Guard against deleting the last admin
  const user = await db.get('SELECT role_id FROM users WHERE id = ?', [id]);
  if (user && user.role_id === 'admin') {
    const adminCount = await db.get('SELECT COUNT(*) as c FROM users WHERE role_id = "admin"');
    if (adminCount.c <= 1) {
       throw new Error("Cannot delete the last system administrator!");
    }
  }

  await db.run('DELETE FROM users WHERE id = ?', [id]);
}

async function loginUser(username, password) {
  const db = await getDb();
  const pwdHash = hashPassword(password);
  
  const user = await db.get(`
    SELECT u.id, u.username, u.name, u.role_id as role, u.is_active 
    FROM users u 
    WHERE u.username = ? AND u.password_hash = ? AND u.is_active = 1
  `, [username, pwdHash]);

  if (!user) {
    throw new Error("Invalid username or password");
  }
  
  return user;
}

module.exports = {
  seedRolesAndAdmin,
  getAllRoles,
  getAllUsers,
  createUser,
  deleteUser,
  loginUser
};
