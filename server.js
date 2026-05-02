const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');
const cors = require('cors');
const session = require('express-session');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '.')));

app.use(session({
    secret: 'super_secret_chat_key',
    resave: false,
    saveUninitialized: true,
}));

// Database Connection
let db;
async function initDb() {
    try {
        db = await mysql.createPool({
            host: 'localhost',
            user: 'root',
            password: '',
            database: 'project',
            waitForConnections: true,
            connectionLimit: 10,
            queueLimit: 0
        });
        console.log('Connected to MySQL database.');
    } catch (err) {
        console.error('Failed to connect to MySQL. Ensure MySQL is running on localhost with user "root".', err);
    }
}
initDb();

// Middleware to check auth
function requireAuth(req, res, next) {
    if (!req.session.user) {
        return res.status(401).json({ success: false, message: 'Not authenticated.' });
    }
    next();
}

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Signup Route
app.post('/api/signup', async (req, res) => {
    const { user, email, password } = req.body;
    if (!user || !email || !password) {
        return res.status(400).json({ success: false, message: 'All fields are required.' });
    }
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        await db.execute('INSERT INTO signup (user, email, password) VALUES (?, ?, ?)', [user, email, hashedPassword]);
        res.json({ success: true, message: 'Registration successfully...' });
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            res.status(400).json({ success: false, message: 'Email already exists.' });
        } else {
            console.error(err);
            res.status(500).json({ success: false, message: 'Server error.' });
        }
    }
});

// Login Route
app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ success: false, message: 'All fields are required.' });
    }
    try {
        const [rows] = await db.execute('SELECT * FROM signup WHERE email = ?', [email]);
        if (rows.length > 0) {
            const user = rows[0];
            let passwordMatch = false;
            if (user.password.startsWith('$2b$') || user.password.startsWith('$2a$')) {
                passwordMatch = await bcrypt.compare(password, user.password);
            } else {
                passwordMatch = (password === user.password);
            }
            if (passwordMatch) {
                req.session.user = { id: user.id, username: user.user, email: user.email };
                res.json({ success: true, message: 'Login successful' });
            } else {
                res.status(401).json({ success: false, message: 'Invalid credentials.' });
            }
        } else {
            res.status(401).json({ success: false, message: 'Invalid credentials.' });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
});

// Check Session Route
app.get('/api/me', (req, res) => {
    if (req.session.user) {
        res.json({ success: true, user: req.session.user });
    } else {
        res.status(401).json({ success: false, message: 'Not authenticated.' });
    }
});

// --- NEW ROOM APIs ---

// Helper: Generate Random 6-char Code
function generateCode() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
}

// Create Room
app.post('/api/create_room', requireAuth, async (req, res) => {
    const username = req.session.user.username;
    const roomCode = generateCode();
    
    try {
        await db.execute('INSERT INTO rooms (room_code, owner_username) VALUES (?, ?)', [roomCode, username]);
        res.json({ success: true, roomCode });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Failed to create room.' });
    }
});

// Check/Join Room
app.post('/api/check_room', requireAuth, async (req, res) => {
    const { roomCode } = req.body;
    const username = req.session.user.username;

    if (!roomCode) {
        return res.status(400).json({ success: false, message: 'Room code is required.' });
    }

    try {
        const [rows] = await db.execute('SELECT * FROM rooms WHERE room_code = ?', [roomCode]);
        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Room does not exist.' });
        }

        const room = rows[0];
        if (room.owner_username === username) {
            return res.status(403).json({ success: false, message: 'You created this room. Please join it from the "My Rooms" section.' });
        }

        res.json({ success: true, message: 'Room validated.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
});

// Get My Rooms
app.get('/api/my_rooms', requireAuth, async (req, res) => {
    const username = req.session.user.username;
    try {
        const [rows] = await db.execute('SELECT room_code, created_at FROM rooms WHERE owner_username = ? ORDER BY created_at DESC', [username]);
        res.json({ success: true, rooms: rows });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
});

// --- END NEW ROOM APIs ---

// Socket.io Real-time Chat
io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);

    // Join a specific room
    socket.on('join_room', async (roomCode) => {
        socket.join(roomCode);
        console.log(`Socket ${socket.id} joined room ${roomCode}`);

        // Fetch previous messages for THIS room only
        try {
            const [rows] = await db.execute('SELECT user, text, created_at FROM messages WHERE room_code = ? ORDER BY created_at ASC LIMIT 100', [roomCode]);
            socket.emit('load_messages', rows);
        } catch (err) {
            console.error("Could not load messages for room", err);
        }
    });

    socket.on('send_message', async (data) => {
        const { roomCode, user, text } = data;
        
        // Broadcast to everyone in the specific room
        io.to(roomCode).emit('receive_message', { user, text });

        // Save to DB with roomCode
        try {
            await db.execute('INSERT INTO messages (room_code, user, text) VALUES (?, ?, ?)', [roomCode, user, text]);
        } catch (err) {
            console.error("Error saving message", err);
        }
    });

    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
