require('dotenv').config();
const express = require('express');
const cors = require('cors');
const pool = require('./database');
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('./swagger.json');

const app = express();
const port = process.env.PORT || 3000;

// Cho phép CORS cho tất cả các routes (Public API)
app.use(cors());

// Phân tích dữ liệu JSON từ request body
app.use(express.json());

// Tích hợp Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// API Routes

// 1. Lấy danh sách tất cả users (Read All)
app.get('/api/users', async (req, res) => {
    try {
        const sql = 'SELECT * FROM users ORDER BY created_at DESC';
        const result = await pool.query(sql);
        res.json({
            message: 'success',
            data: result.rows
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 2. Lấy thông tin chi tiết một user (Read One)
app.get('/api/users/:id', async (req, res) => {
    try {
        const sql = 'SELECT * FROM users WHERE id = $1';
        const result = await pool.query(sql, [req.params.id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Không tìm thấy người dùng' });
        }
        res.json({
            message: 'success',
            data: result.rows[0]
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 3. Tạo mới user (Create)
app.post('/api/users', async (req, res) => {
    const { name, email, phone, address } = req.body;
    
    if (!name || !email) {
        return res.status(400).json({ error: 'Trường name và email là bắt buộc' });
    }

    try {
        const sql = 'INSERT INTO users (name, email, phone, address) VALUES ($1, $2, $3, $4) RETURNING *';
        const params = [name, email, phone || null, address || null];
        const result = await pool.query(sql, params);
        
        res.status(201).json({
            message: 'Tạo người dùng thành công',
            data: result.rows[0]
        });
    } catch (err) {
        // Mã lỗi 23505 là unique_violation trong PostgreSQL
        if (err.code === '23505') {
            return res.status(409).json({ error: 'Email đã tồn tại trong hệ thống' });
        }
        res.status(500).json({ error: err.message });
    }
});

// 4. Cập nhật thông tin user (Update)
app.put('/api/users/:id', async (req, res) => {
    const { name, email, phone, address } = req.body;
    
    if (!name || !email) {
        return res.status(400).json({ error: 'Trường name và email là bắt buộc' });
    }

    try {
        const sql = 'UPDATE users SET name = $1, email = $2, phone = $3, address = $4 WHERE id = $5 RETURNING *';
        const params = [name, email, phone || null, address || null, req.params.id];
        const result = await pool.query(sql, params);
        
        if (result.rowCount === 0) {
            return res.status(404).json({ error: 'Không tìm thấy người dùng' });
        }
        
        res.json({
            message: 'Cập nhật người dùng thành công',
            data: result.rows[0]
        });
    } catch (err) {
        if (err.code === '23505') {
            return res.status(409).json({ error: 'Email đã tồn tại trong hệ thống' });
        }
        res.status(500).json({ error: err.message });
    }
});

// 5. Xóa user (Delete)
app.delete('/api/users/:id', async (req, res) => {
    try {
        const sql = 'DELETE FROM users WHERE id = $1';
        const result = await pool.query(sql, [req.params.id]);
        
        if (result.rowCount === 0) {
            return res.status(404).json({ error: 'Không tìm thấy người dùng' });
        }
        
        res.json({
            message: 'Xóa người dùng thành công'
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Khởi động server
app.listen(port, () => {
    console.log(`Server đang chạy tại: http://localhost:${port}`);
    console.log(`Public API đã được bật nhờ CORS, có thể nhận request từ mọi origin.`);
});
