require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    // Cho phép kết nối SSL (thường Render và các dịch vụ cloud yêu cầu)
    ssl: {
        rejectUnauthorized: false
    }
});

// Kiểm tra kết nối
pool.connect((err, client, release) => {
    if (err) {
        console.error('Lỗi khi kết nối đến PostgreSQL', err.stack);
    } else {
        console.log('Đã kết nối thành công đến database PostgreSQL.');
        
        // Tạo bảng users nếu chưa tồn tại (Dùng SERIAL cho PostgreSQL)
        const createTableQuery = `
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                email VARCHAR(255) NOT NULL UNIQUE,
                phone VARCHAR(50),
                address TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `;
        
        client.query(createTableQuery, (err, result) => {
            release();
            if (err) {
                console.error('Lỗi khi tạo bảng users', err.stack);
            } else {
                console.log('Bảng users đã sẵn sàng.');
            }
        });
    }
});

module.exports = pool;
