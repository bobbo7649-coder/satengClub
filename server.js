const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const fs = require('fs');
const path = require('path');
const multer = require('multer');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

const PORT = process.env.PORT || 3000;
const DB_FILE = path.join(__dirname, 'database.json');
const UPLOADS_DIR = path.join(__dirname, 'uploads');
const ADMIN_PASSWORD = "sateng2026";
const ADMIN_TOKEN = "admin_session_" + Math.random().toString(36).substring(2, 15);

console.log(`-----------------------------------------------`);
console.log(`🔑 ADMIN PASSWORD IS: ${ADMIN_PASSWORD}`);
console.log(`🔒 ADMIN SESSION TOKEN GENERATED SUCCESSFULLY`);
console.log(`-----------------------------------------------`);

// Create uploads directory if it doesn't exist
if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Default Matches Database
const defaultMatches = [
    { id: 1, type: "match", date: "14 มิถุนายน 2569", time: "16.30", home: "บ้านร่ม", away: "ตลาดเกษตร", hScore: 4, aScore: 1, status: 'จบ' },
    { id: 2, type: "match", date: "15 มิถุนายน 2569", time: "16.30", home: "ห้าแยกกำปงบาโง", away: "หัวสะพานสะเตง", hScore: null, aScore: null, status: 'เลื่อน' },
    { id: 3, type: "match", date: "16 มิถุนายน 2569", time: "16.30", home: "บ้านร่ม", away: "เอกราช", hScore: 3, aScore: 1, status: 'จบ' },
    { id: 4, type: "match", date: "17 มิถุนายน 2569", time: "16.30", home: "ตลาดเกษตร", away: "หัวสะพานสะเตง", hScore: 2, aScore: 4, status: 'จบ' },
    { id: 5, type: "match", date: "18 มิถุนายน 2569", time: "16.30", home: "ห้าแยกกำปงบาโง", away: "เอกราช", hScore: 0, aScore: 1, status: 'จบ' },
    { id: 6, type: "match", date: "19 มิถุนายน 2569", time: "16.30", home: "หัวสะพานสะเตง", away: "บ้านร่ม", hScore: 1, aScore: 1, status: 'จบ' },
    { id: 7, type: "match", date: "20 มิถุนายน 2569", time: "16.30", home: "ตลาดเกษตร", away: "ห้าแยกกำปงบาโง", hScore: 4, aScore: 0, status: 'จบ' },
    { id: 8, type: "match", date: "21 มิถุนายน 2569", time: "16.30", home: "หัวสะพานสะเตง", away: "เอกราช", hScore: 3, aScore: 1, status: 'รอแข่ง' },
    { id: 9, type: "match", date: "22 มิถุนายน 2569", time: "16.30", home: "บ้านร่ม", away: "ห้าแยกกำปงบาโง", hScore: 4, aScore: 0, status: 'รอแข่ง' },
    { id: 10, type: "match", date: "23 มิถุนายน 2569", time: "16.30", home: "เอกราช", away: "ตลาดเกษตร", hScore: null, aScore: null, status: 'รอแข่ง' },
    { id: "break1", type: "rest", text: "💤 พักการแข่งขัน 1 วัน" },
    { id: 11, type: "match", date: "25 มิถุนายน 2569", time: "16.30", home: "ตลาดเกษตร", away: "เอกราช", hScore: null, aScore: null, status: 'รอแข่ง' },
    { id: 12, type: "match", date: "26 มิถุนายน 2569", time: "16.30", home: "ห้าแยกกำปงบาโง", away: "บ้านร่ม", hScore: null, aScore: null, status: 'รอแข่ง' },
    { id: 13, type: "match", date: "27 มิถุนายน 2569", time: "16.30", home: "เอกราช", away: "หัวสะพานสะเตง", hScore: null, aScore: null, status: 'รอแข่ง' },
    { id: 14, type: "match", date: "28 มิถุนายน 2569", time: "16.30", home: "ห้าแยกกำปงบาโง", away: "ตลาดเกษตร", hScore: null, aScore: null, status: 'รอแข่ง' },
    { id: 15, type: "match", date: "29 มิถุนายน 2569", time: "16.30", home: "บ้านร่ม", away: "หัวสะพานสะเตง", hScore: null, aScore: null, status: 'รอแข่ง' },
    { id: 16, type: "match", date: "30 มิถุนายน 2569", time: "16.30", home: "เอกราช", away: "ห้าแยกกำปงบาโง", hScore: null, aScore: null, status: 'รอแข่ง' },
    { id: 17, type: "match", date: "1 กรกฎาคม 2569", time: "16.30", home: "หัวสะพานสะเตง", away: "ตลาดเกษตร", hScore: null, aScore: null, status: 'รอแข่ง' },
    { id: 18, type: "match", date: "2 กรกฎาคม 2569", time: "16.30", home: "เอกราช", away: "บ้านร่ม", hScore: null, aScore: null, status: 'รอแข่ง' },
    { id: 19, type: "match", date: "3 กรกฎาคม 2569", time: "16.30", home: "หัวสะพานสะเตง", away: "ห้าแยกกำปงบาโง", hScore: null, aScore: null, status: 'รอแข่ง' },
    { id: 20, type: "match", date: "4 กรกฎาคม 2569", time: "16.30", home: "บ้านร่ม", away: "ตลาดเกษตร", hScore: null, aScore: null, status: 'รอแข่ง' },
    { id: "break2", type: "rest", text: "💤 พักการแข่งขัน 1 วัน" },
    { id: 21, type: "final", date: "6 กรกฎาคม 2569", time: "16.30", home: "คะแนนที่ 1", away: "คะแนนที่ 2", hScore: null, aScore: null, status: 'รอแข่ง' }
];

let db = { matches: defaultMatches, videoUrl: "" };

// Load database from file
function loadDatabase() {
    try {
        if (fs.existsSync(DB_FILE)) {
            const fileData = fs.readFileSync(DB_FILE, 'utf8');
            db = JSON.parse(fileData);
            console.log("Database loaded successfully.");
        } else {
            saveDatabase();
            console.log("Database initialized with default matches.");
        }
    } catch (error) {
        console.error("Error loading database, using defaults:", error);
    }
}

// Save database to file
function saveDatabase() {
    try {
        fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
    } catch (error) {
        console.error("Error saving database to file:", error);
    }
}

loadDatabase();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static assets from uploads directory
app.use('/uploads', express.static(UPLOADS_DIR));

// Serve manud.html as the user home page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'manud.html'));
});

// Serve admin.html as the admin controls page
app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin.html'));
});

// Serve other static assets if any from root
app.use(express.static(__dirname));

// Multer storage configuration for video highlights upload
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, UPLOADS_DIR);
    },
    filename: function (req, file, cb) {
        // Generate a cache-busting timestamped file name
        const ext = path.extname(file.originalname) || '.mp4';
        cb(null, `highlight-${Date.now()}${ext}`);
    }
});

const upload = multer({
    storage: storage,
    fileFilter: function (req, file, cb) {
        if (file.mimetype.startsWith('video/')) {
            cb(null, true);
        } else {
            cb(new Error('Only video files are allowed!'), false);
        }
    },
    limits: {
        fileSize: 100 * 1024 * 1024 // 100 MB max size limit
    }
});

// Upload endpoint with token authorization check
app.post('/api/upload-video', (req, res, next) => {
    const authHeader = req.headers['authorization'];
    if (authHeader === `Bearer ${ADMIN_TOKEN}`) {
        next();
    } else {
        res.status(401).json({ error: "Unauthorized: Invalid or missing admin token." });
    }
}, upload.single('video'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: "No video file provided." });
        }
        
        // Update database with the server url path to the uploaded video
        const videoRelativeUrl = `/uploads/${req.file.filename}`;
        db.videoUrl = videoRelativeUrl;
        saveDatabase();
        
        // Broadcast the updated state to all connected clients
        io.emit('dataUpdated', db);
        
        return res.status(200).json({ success: true, videoUrl: videoRelativeUrl });
    } catch (error) {
        console.error("Upload error:", error);
        return res.status(500).json({ error: error.message || "An error occurred during file upload." });
    }
});

// Socket.io Real-time connection handlers
io.on('connection', (socket) => {
    console.log(`Client connected: ${socket.id}`);
    
    // Bootstrap initial data to the newly connected client
    socket.emit('dataUpdated', db);

    // Admin login verification event
    socket.on('adminLogin', (data, callback) => {
        const { password } = data || {};
        if (password === ADMIN_PASSWORD) {
            callback({ success: true, token: ADMIN_TOKEN });
            console.log(`Admin login successful for socket: ${socket.id}`);
        } else {
            callback({ success: false, error: "รหัสผ่านผู้ดูแลระบบไม่ถูกต้อง!" });
            console.log(`Admin login failed for socket: ${socket.id}`);
        }
    });
    
    // Change score event from admin (requires token validation)
    socket.on('changeMatchScore', (data) => {
        const { token, id, field, value } = data || {};
        
        if (token !== ADMIN_TOKEN) {
            console.warn(`Unauthorized changeMatchScore attempt from socket: ${socket.id}`);
            return;
        }

        const match = db.matches.find(item => item.id === id);
        
        if (match) {
            if (field === 'home') match.hScore = value === "" ? null : parseInt(value);
            if (field === 'away') match.aScore = value === "" ? null : parseInt(value);
            if (field === 'status') match.status = value;
            
            saveDatabase();
            
            // Broadcast the update to all connected clients (including the sender)
            io.emit('dataUpdated', db);
            console.log(`Match ${id} updated by admin: ${field} = ${value}`);
        }
    });
    
    // Reset database to default matches and empty video URL (requires token validation)
    socket.on('resetData', (data) => {
        const { token } = data || {};
        
        if (token !== ADMIN_TOKEN) {
            console.warn(`Unauthorized resetData attempt from socket: ${socket.id}`);
            return;
        }

        db = { matches: defaultMatches, videoUrl: "" };
        saveDatabase();
        io.emit('dataUpdated', db);
        console.log("Database was reset to default values by admin.");
    });
    
    socket.on('disconnect', () => {
        console.log(`Client disconnected: ${socket.id}`);
    });
});

server.listen(PORT, () => {
    console.log(`SATENG CLUB Backend server running on http://localhost:${PORT}`);
});
