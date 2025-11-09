/**
 * RTLS Tracker Simulation - Node.js Backend
 * Simulates 10 devices moving on a map of Turkey and broadcasts their positions via WebSocket.
 */

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

// Initialize Express app
const app = express();
const server = http.createServer(app);

// Configure Socket.IO with improved connection stability
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    },
    pingTimeout: 60000,  // Timeout for ping/pong (60 seconds)
    pingInterval: 25000  // Send ping every 25 seconds
});

// Serve static files from the 'static' directory
app.use('/static', express.static(path.join(__dirname, 'static')));

// Serve index.html at root
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'static', 'index.html'));
});

// Store device positions (device_id -> {lat, lng, timestamp})
let devices = {};

// Turkey map boundaries (latitude and longitude)
// Turkey coordinates: approximately 36°N to 42°N, 26°E to 45°E
const MAP_MIN_LAT = 36.0;  // Southern border
const MAP_MAX_LAT = 42.0;  // Northern border
const MAP_MIN_LNG = 26.0;  // Western border
const MAP_MAX_LNG = 45.0;  // Eastern border

/**
 * Initialize 10 devices with random starting positions in Turkey
 */
function initializeDevices() {
    devices = {};
    for (let deviceId = 1; deviceId <= 10; deviceId++) {
        devices[deviceId] = {
            id: deviceId,
            lat: MAP_MIN_LAT + Math.random() * (MAP_MAX_LAT - MAP_MIN_LAT),
            lng: MAP_MIN_LNG + Math.random() * (MAP_MAX_LNG - MAP_MIN_LNG),
            timestamp: Date.now() / 1000 // Unix timestamp in seconds
        };
    }
    console.log(`Initialized ${Object.keys(devices).length} devices in Turkey`);
}

/**
 * Update positions of all devices with small random movements within Turkey.
 * This simulates devices moving around Turkey.
 */
function updateDevicePositions() {
    // Movement range per update in degrees (small steps to simulate smooth movement)
    // Approximately 0.01-0.02 degrees = ~1-2 km movement
    const movementRangeLat = 0.015;  // latitude movement range
    const movementRangeLng = 0.02;    // longitude movement range (slightly larger due to Turkey's width)
    
    for (const deviceId in devices) {
        const device = devices[deviceId];
        
        // Generate small random movement
        const deltaLat = (Math.random() - 0.5) * 2 * movementRangeLat;
        const deltaLng = (Math.random() - 0.5) * 2 * movementRangeLng;
        
        // Update position with boundary checking (keep devices within Turkey)
        const newLat = Math.max(MAP_MIN_LAT, Math.min(MAP_MAX_LAT, device.lat + deltaLat));
        const newLng = Math.max(MAP_MIN_LNG, Math.min(MAP_MAX_LNG, device.lng + deltaLng));
        
        // Update device data
        devices[deviceId] = {
            id: parseInt(deviceId),
            lat: newLat,
            lng: newLng,
            timestamp: Date.now() / 1000 // Unix timestamp in seconds
        };
    }
}

/**
 * Broadcast device positions to all connected clients
 */
function broadcastPositions() {
    try {
        // Update all device positions
        updateDevicePositions();
        
        // Convert devices object to array
        const devicesArray = Object.values(devices);
        
        // Broadcast updated positions to all connected clients
        io.emit('device_update', {
            devices: devicesArray
        });
    } catch (error) {
        console.error('Error broadcasting positions:', error);
    }
}

// Initialize devices on server start
initializeDevices();

// Socket.IO connection handling
io.on('connection', (socket) => {
    console.log(`Client connected: ${socket.id}`);
    
    // Send initial device positions when a client connects
    const devicesArray = Object.values(devices);
    socket.emit('device_update', {
        devices: devicesArray
    });
    
    // Handle client disconnection
    socket.on('disconnect', () => {
        console.log(`Client disconnected: ${socket.id}`);
    });
});

// Start broadcasting positions every 2 seconds
setInterval(broadcastPositions, 2000);

// Start the server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log(`RTLS Tracker Simulation server running on http://localhost:${PORT}`);
    console.log(`Tracking ${Object.keys(devices).length} devices in Turkey`);
});

