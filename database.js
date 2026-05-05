const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Lỗi khi kết nối database', err.message);
    } else {
        console.log('Đã kết nối thành công đến database SQLite.');
        
        // Tạo bảng users nếu chưa tồn tại
        const createTableQuery = `
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                phone TEXT,
                address TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `;
        
        db.run(createTableQuery, (err) => {
            if (err) {
                console.error('Lỗi khi tạo bảng', err.message);
            } else {
                console.log('Bảng users đã sẵn sàng.');
            }
        });
    }
});

module.exports = db;
