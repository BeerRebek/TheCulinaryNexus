const { getDb } = require('../db');
const crypto = require('crypto');

// WAITLIST
async function getWaitlist() {
  const db = await getDb();
  return db.all('SELECT * FROM waitlist ORDER BY arrived_at ASC');
}

async function addWaitlistEntry(data) {
  const db = await getDb();
  const id = 'w_' + crypto.randomBytes(4).toString('hex');
  await db.run(
    'INSERT INTO waitlist (id, name, phone, party_size, quoted_time) VALUES (?, ?, ?, ?, ?)',
    [id, data.name, data.phone, data.partySize, data.quotedTime]
  );
  return id;
}

async function removeWaitlistEntry(id) {
  const db = await getDb();
  await db.run('DELETE FROM waitlist WHERE id = ?', [id]);
}

// RESERVATIONS
async function getReservations() {
  const db = await getDb();
  return db.all('SELECT * FROM reservations ORDER BY time ASC');
}

async function addReservation(data) {
  const db = await getDb();
  const id = 'r_' + crypto.randomBytes(4).toString('hex');
  await db.run(
    'INSERT INTO reservations (id, name, phone, time, party_size, status) VALUES (?, ?, ?, ?, ?, "upcoming")',
    [id, data.name, data.phone, data.time, data.partySize]
  );
  return id;
}

async function updateReservationStatus(id, status) {
  const db = await getDb();
  await db.run('UPDATE reservations SET status = ? WHERE id = ?', [status, id]);
}

module.exports = {
  getWaitlist,
  addWaitlistEntry,
  removeWaitlistEntry,
  getReservations,
  addReservation,
  updateReservationStatus
};
