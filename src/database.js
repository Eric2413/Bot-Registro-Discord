const Database = require("better-sqlite3");

const db = new Database("./database.db");

db.prepare(`
CREATE TABLE IF NOT EXISTS members (
    userId TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    cityId TEXT NOT NULL,
    phone TEXT NOT NULL,
    recrutador TEXT,
    status TEXT DEFAULT 'pendente'
)
`).run();

// adiciona a coluna recrutador caso o banco já exista
try {
    db.prepare(`
        ALTER TABLE members
        ADD COLUMN recrutador TEXT
    `).run();
} catch {}

function getMember(userId) {
    return db
        .prepare("SELECT * FROM members WHERE userId = ?")
        .get(userId);
}

function setMember(
    userId,
    name,
    cityId,
    phone,
    recrutador,
    status = "pendente"
) {
    db.prepare(`
        INSERT OR REPLACE INTO members
        (userId, name, cityId, phone, recrutador, status)
        VALUES (?, ?, ?, ?, ?, ?)
    `).run(
        userId,
        name,
        cityId,
        phone,
        recrutador,
        status
    );
}

function updateStatus(userId, status) {
    db.prepare(`
        UPDATE members
        SET status = ?
        WHERE userId = ?
    `).run(status, userId);
}

function deleteMember(userId) {
    db.prepare(`
        DELETE FROM members
        WHERE userId = ?
    `).run(userId);
}

module.exports = {
    getMember,
    setMember,
    updateStatus,
    deleteMember
};