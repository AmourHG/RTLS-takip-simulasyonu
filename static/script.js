/**
 * RTLS Tracker Simulation - Frontend JavaScript
 * Handles WebSocket connections and Leaflet map updates
 */

// Initialize map centered on Turkey
// Turkey center: approximately 39°N, 35°E
const map = L.map('map').setView([39.0, 35.5], 6);

// Add OpenStreetMap tile layer
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors',
    maxZoom: 19
}).addTo(map);

// Store device markers (device_id -> Leaflet marker)
const deviceMarkers = {};

// Store device data for info panel
const deviceData = {};

// Initialize WebSocket connection with reconnection settings
const socket = io({
    reconnection: true,           // Enable automatic reconnection
    reconnectionDelay: 1000,      // Wait 1 second before reconnecting
    reconnectionDelayMax: 5000,   // Maximum delay between reconnection attempts
    reconnectionAttempts: Infinity, // Try to reconnect forever
    timeout: 20000,               // Connection timeout (20 seconds)
    transports: ['websocket', 'polling'] // Try websocket first, fallback to polling
});

// Connection status elements
const statusElement = document.getElementById('status');
const deviceListElement = document.getElementById('device-list');

/**
 * Update connection status display
 */
function updateStatus(connected) {
    if (connected) {
        statusElement.textContent = 'Bağlı';
        statusElement.className = 'status connected';
    } else {
        statusElement.textContent = 'Bağlantı Yok';
        statusElement.className = 'status disconnected';
    }
}

/**
 * Create or update a device marker on the map
 * Devices now use actual lat/lng coordinates within Turkey
 */
function updateDeviceMarker(device) {
    const deviceId = device.id;
    const lat = device.lat;
    const lng = device.lng;
    
    // Store device data
    deviceData[deviceId] = device;
    
    // Check if marker already exists
    if (deviceMarkers[deviceId]) {
        // Update existing marker position with smooth animation
        deviceMarkers[deviceId].setLatLng([lat, lng]);
    } else {
        // Create new marker with custom icon
        const icon = L.divIcon({
            className: 'device-marker',
            html: `<div style="
                background-color: #3498db;
                width: 20px;
                height: 20px;
                border-radius: 50%;
                border: 3px solid white;
                box-shadow: 0 2px 4px rgba(0,0,0,0.3);
            "></div>`,
            iconSize: [20, 20],
            iconAnchor: [10, 10]
        });
        
        // Create marker and add to map
        const marker = L.marker([lat, lng], { icon: icon })
            .addTo(map)
            .bindPopup(`Cihaz ${deviceId}<br>Konum: ${lat.toFixed(4)}°N, ${lng.toFixed(4)}°E`);
        
        deviceMarkers[deviceId] = marker;
    }
}

/**
 * Update the device list in the info panel
 */
function updateDeviceList() {
    let html = '';
    for (const deviceId in deviceData) {
        const device = deviceData[deviceId];
        html += `
            <div class="device-item">
                <strong>Cihaz ${device.id}</strong><br>
                Konum: ${device.lat.toFixed(4)}°N, ${device.lng.toFixed(4)}°E<br>
                Güncelleme: ${new Date(device.timestamp * 1000).toLocaleTimeString()}
            </div>
        `;
    }
    deviceListElement.innerHTML = html || '<div class="device-item">Cihaz yok</div>';
}

/**
 * Handle WebSocket connection event
 */
socket.on('connect', function() {
    console.log('Connected to server');
    updateStatus(true);
});

/**
 * Handle WebSocket disconnection event
 */
socket.on('disconnect', function(reason) {
    console.log('Disconnected from server:', reason);
    updateStatus(false);
});

/**
 * Handle reconnection attempt
 */
socket.on('reconnect_attempt', function(attemptNumber) {
    console.log('Reconnection attempt:', attemptNumber);
    statusElement.textContent = `Yeniden bağlanılıyor... (${attemptNumber})`;
    statusElement.className = 'status disconnected';
});

/**
 * Handle successful reconnection
 */
socket.on('reconnect', function(attemptNumber) {
    console.log('Reconnected after', attemptNumber, 'attempts');
    updateStatus(true);
});

/**
 * Handle reconnection error
 */
socket.on('reconnect_error', function(error) {
    console.log('Reconnection error:', error);
});

/**
 * Handle connection error
 */
socket.on('connect_error', function(error) {
    console.log('Connection error:', error);
    updateStatus(false);
});

/**
 * Handle device position updates from server
 */
socket.on('device_update', function(data) {
    console.log('Received device update:', data);
    
    // Update all device markers
    if (data.devices && Array.isArray(data.devices)) {
        data.devices.forEach(device => {
            updateDeviceMarker(device);
        });
        
        // Update device list panel
        updateDeviceList();
    }
});

// Initial status
updateStatus(false);


