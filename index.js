const express = require('express');
const cors = require('cors');
const db = require('./database');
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
app.get('/api/users', (req, res) => {
    const sql = 'SELECT * FROM users ORDER BY created_at DESC';
    db.all(sql, [], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json({
            message: 'success',
            data: rows
        });
    });
});

// 2. Lấy thông tin chi tiết một user (Read One)
app.get('/api/users/:id', (req, res) => {
    const sql = 'SELECT * FROM users WHERE id = ?';
    const params = [req.params.id];
    db.get(sql, params, (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (!row) {
            return res.status(404).json({ error: 'Không tìm thấy người dùng' });
        }
        res.json({
            message: 'success',
            data: row
        });
    });
});

// 3. Tạo mới user (Create)
app.post('/api/users', (req, res) => {
    const { name, email, phone, address } = req.body;
    
    // Validate dữ liệu bắt buộc
    if (!name || !email) {
        return res.status(400).json({ error: 'Trường name và email là bắt buộc' });
    }

    const sql = 'INSERT INTO users (name, email, phone, address) VALUES (?, ?, ?, ?)';
    const params = [name, email, phone || null, address || null];
    
    db.run(sql, params, function (err) {
        if (err) {
            // Xử lý lỗi trùng email (UNIQUE constraint failed)
            if (err.message.includes('UNIQUE constraint failed')) {
                return res.status(409).json({ error: 'Email đã tồn tại trong hệ thống' });
            }
            return res.status(500).json({ error: err.message });
        }
        
        res.status(201).json({
            message: 'Tạo người dùng thành công',
            data: {
                id: this.lastID,
                name,
                email,
                phone,
                address
            }
        });
    });
});

// 4. Cập nhật thông tin user (Update)
app.put('/api/users/:id', (req, res) => {
    const { name, email, phone, address } = req.body;
    
    if (!name || !email) {
        return res.status(400).json({ error: 'Trường name và email là bắt buộc' });
    }

    const sql = 'UPDATE users SET name = ?, email = ?, phone = ?, address = ? WHERE id = ?';
    const params = [name, email, phone || null, address || null, req.params.id];
    
    db.run(sql, params, function (err) {
        if (err) {
            if (err.message.includes('UNIQUE constraint failed')) {
                return res.status(409).json({ error: 'Email đã tồn tại trong hệ thống' });
            }
            return res.status(500).json({ error: err.message });
        }
        
        // Nếu không có bản ghi nào bị thay đổi nghĩa là ID không tồn tại
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Không tìm thấy người dùng' });
        }
        
        res.json({
            message: 'Cập nhật người dùng thành công',
            data: {
                id: req.params.id, // req.params.id là chuỗi, có thể cần parse sang số
                name,
                email,
                phone,
                address
            }
        });
    });
});

// 5. Xóa user (Delete)
app.delete('/api/users/:id', (req, res) => {
    const sql = 'DELETE FROM users WHERE id = ?';
    const params = [req.params.id];
    
    db.run(sql, params, function (err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Không tìm thấy người dùng' });
        }
        
        res.json({
            message: 'Xóa người dùng thành công'
        });
    });
});

// Khởi động server
app.listen(port, () => {
    console.log(`Server đang chạy tại: http://localhost:${port}`);
    console.log(`Public API đã được bật nhờ CORS, có thể nhận request từ mọi origin.`);
});
