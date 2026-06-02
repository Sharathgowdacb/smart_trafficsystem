const express = require('express');
const fs = require('fs/promises');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 8000;
const ROOT_DIR = __dirname;
const DATA_DIR = path.join(ROOT_DIR, 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const PROFILES_FILE = path.join(DATA_DIR, 'policeProfiles.json');
const USER_PROFILES_FILE = path.join(DATA_DIR, 'userProfilesData.json');
const EMERGENCY_FILE = path.join(DATA_DIR, 'emergencyData.json');
const TRAFFIC_FILE = path.join(DATA_DIR, 'trafficData.json');
const CONGESTION_FILE = path.join(DATA_DIR, 'congestionControls.json');
const SIGNAL_FILE = path.join(DATA_DIR, 'signalControls.json');
const ROADBLOCK_FILE = path.join(DATA_DIR, 'roadBlocks.json');
const VIOLATION_FILE = path.join(DATA_DIR, 'violationData.json');
const PARKING_FILE = path.join(DATA_DIR, 'parkingData.json');

const DEFAULT_SIGNALS = [
    { id: 'main-road', name: 'Main Road Signal' },
    { id: 'airport-rd', name: 'Airport Rd Signal' },
    { id: 'tech-park', name: 'Tech Park Signal' },
    { id: 'cbd', name: 'CBD Signal' }
];

const ROADBLOCK_POOL = [
    { id: 'RB-001', location: 'Main Bazaar', duration: '2 hours', officer: 'Officer Smith' },
    { id: 'RB-002', location: 'Airport Road', duration: '1.5 hours', officer: 'Officer Patel' },
    { id: 'RB-003', location: 'Tech Park', duration: '3 hours', officer: 'Officer Khan' },
    { id: 'RB-004', location: 'City Center', duration: '2 hours', officer: 'Officer Rao' },
    { id: 'RB-005', location: 'Silk Board', duration: '2.5 hours', officer: 'Officer Iyer' },
    { id: 'RB-006', location: 'Hebbal', duration: '1 hour', officer: 'Officer Nair' },
    { id: 'RB-007', location: 'MG Road', duration: '3.5 hours', officer: 'Officer Fernandes' },
    { id: 'RB-008', location: 'Whitefield', duration: '2 hours', officer: 'Officer Das' }
];

app.use(express.json({ limit: '10mb' }));
app.use(express.static(ROOT_DIR));

async function readJson(filePath) {
    const content = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(content);
}

async function writeJson(filePath, data) {
    await fs.writeFile(filePath, `${JSON.stringify(data, null, 2)}\n`, 'utf-8');
}

function sanitizeText(value, fallback = '') {
    if (typeof value !== 'string') {
        return fallback;
    }
    return value.trim();
}

function sanitizeProfilePayload(payload, fallbackName = 'Police Officer') {
    const name = sanitizeText(payload.name, fallbackName) || fallbackName;
    const designation = sanitizeText(payload.designation, 'Traffic Police Officer') || 'Traffic Police Officer';
    const station = sanitizeText(payload.station, 'Central Police Station') || 'Central Police Station';
    const city = sanitizeText(payload.city, 'Bengaluru') || 'Bengaluru';

    let profilePicture = '';
    if (typeof payload.profilePicture === 'string' && payload.profilePicture.startsWith('data:image/')) {
        profilePicture = payload.profilePicture;
    }

    return { name, designation, station, city, profilePicture };
}

async function getPoliceUserById(userId) {
    const users = await readJson(USERS_FILE);
    return users.find(user => Number(user.id) === Number(userId) && user.role === 'police') || null;
}

function randomFourDigits() {
    return String(Math.floor(1000 + Math.random() * 9000));
}

function generateVehicleId(vehicleType, usedIds) {
    const normalizedType = String(vehicleType || '').toLowerCase();
    const prefix = normalizedType === 'ambulance' ? 'KA 01' : 'KA 02';

    let candidate = `${prefix} ${randomFourDigits()}`;
    while (usedIds.has(candidate)) {
        candidate = `${prefix} ${randomFourDigits()}`;
    }

    usedIds.add(candidate);
    return candidate;
}

function normalizeEmergencyVehicles(vehicles) {
    const normalizedVehicles = Array.isArray(vehicles) ? vehicles : [];
    const usedIds = new Set();
    let hasUpdates = false;

    for (const vehicle of normalizedVehicles) {
        const vehicleType = String(vehicle.vehicle_type || '').toLowerCase();
        const requiresRegionalId = vehicleType === 'ambulance' || vehicleType === 'fire truck';

        if (requiresRegionalId) {
            const expectedPrefix = vehicleType === 'ambulance' ? 'KA 01' : 'KA 02';
            const validPattern = new RegExp(`^${expectedPrefix} \\d{4}$`);

            if (!validPattern.test(String(vehicle.vehicle_id || '').trim()) || usedIds.has(vehicle.vehicle_id)) {
                vehicle.vehicle_id = generateVehicleId(vehicle.vehicle_type, usedIds);
                hasUpdates = true;
            } else {
                usedIds.add(vehicle.vehicle_id);
            }
        }

        if (typeof vehicle.route_cleared !== 'boolean') {
            vehicle.route_cleared = false;
            hasUpdates = true;
        }

        if (vehicle.route_cleared) {
            if (typeof vehicle.route_cleared_at !== 'string' || !vehicle.route_cleared_at.trim()) {
                vehicle.route_cleared_at = new Date().toISOString();
                hasUpdates = true;
            }
        } else if (vehicle.route_cleared_at) {
            vehicle.route_cleared_at = null;
            hasUpdates = true;
        }
    }

    return { normalizedVehicles, hasUpdates };
}

function resetEmergencyRoutes(vehicles) {
    let hasUpdates = false;
    const normalizedVehicles = Array.isArray(vehicles) ? vehicles : [];

    for (const vehicle of normalizedVehicles) {
        const vehicleType = String(vehicle.vehicle_type || '').toLowerCase();
        const supportsClearRoute = vehicleType === 'ambulance' || vehicleType === 'fire truck';

        if (supportsClearRoute) {
            if (vehicle.route_cleared || vehicle.route_cleared_at) {
                vehicle.route_cleared = false;
                vehicle.route_cleared_at = null;
                hasUpdates = true;
            }
        }
    }

    return { normalizedVehicles, hasUpdates };
}

function normalizeCongestionControls(trafficAreas, controls) {
    const normalizedControls = Array.isArray(controls) ? controls : [];
    const trafficList = Array.isArray(trafficAreas) ? trafficAreas : [];
    const byId = new Map(normalizedControls.map(control => [String(control.id), control]));
    let hasUpdates = false;

    for (const area of trafficList) {
        const key = String(area.id);
        if (!byId.has(key)) {
            byId.set(key, {
                id: area.id,
                area: area.area,
                controlled: false,
                controlled_at: null
            });
            hasUpdates = true;
        }
    }

    const result = Array.from(byId.values()).map(control => {
        const normalized = {
            id: control.id,
            area: control.area || '',
            controlled: Boolean(control.controlled),
            controlled_at: control.controlled ? control.controlled_at || null : null
        };

        if (normalized.controlled && !normalized.controlled_at) {
            normalized.controlled_at = new Date().toISOString();
            hasUpdates = true;
        }

        if (!normalized.controlled && normalized.controlled_at) {
            normalized.controlled_at = null;
            hasUpdates = true;
        }

        return normalized;
    });

    return { normalizedControls: result, hasUpdates };
}

function normalizeSignalControls(controls) {
    const normalizedControls = Array.isArray(controls) ? controls : [];
    const byId = new Map(normalizedControls.map(control => [String(control.id), control]));
    let hasUpdates = false;

    for (const signal of DEFAULT_SIGNALS) {
        if (!byId.has(signal.id)) {
            byId.set(signal.id, {
                id: signal.id,
                name: signal.name,
                state: 'green',
                updated_at: null
            });
            hasUpdates = true;
        }
    }

    const result = Array.from(byId.values()).map(control => {
        const state = ['red', 'yellow', 'green'].includes(control.state) ? control.state : 'green';
        const normalized = {
            id: control.id,
            name: control.name || '',
            state,
            updated_at: state ? control.updated_at || null : null
        };

        if (!normalized.updated_at && normalized.state) {
            normalized.updated_at = new Date().toISOString();
            hasUpdates = true;
        }

        return normalized;
    });

    return { normalizedSignals: result, hasUpdates };
}


app.get('/api/police-profile/:userId', async (req, res) => {
    try {
        const userId = Number(req.params.userId);
        if (!Number.isInteger(userId)) {
            return res.status(400).json({ message: 'Invalid userId' });
        }

        const policeUser = await getPoliceUserById(userId);
        if (!policeUser) {
            return res.status(404).json({ message: 'Police user not found' });
        }

        const profiles = await readJson(PROFILES_FILE);
        let profile = profiles.find(item => Number(item.userId) === userId);

        if (!profile) {
            profile = {
                userId,
                name: policeUser.name,
                designation: 'Traffic Police Officer',
                station: 'Central Police Station',
                city: 'Bengaluru',
                profilePicture: ''
            };
            profiles.push(profile);
            await writeJson(PROFILES_FILE, profiles);
        }

        return res.json(profile);
    } catch (error) {
        console.error('Error getting police profile:', error);
        return res.status(500).json({ message: 'Failed to load police profile' });
    }
});

app.put('/api/police-profile/:userId', async (req, res) => {
    try {
        const userId = Number(req.params.userId);
        if (!Number.isInteger(userId)) {
            return res.status(400).json({ message: 'Invalid userId' });
        }

        const policeUser = await getPoliceUserById(userId);
        if (!policeUser) {
            return res.status(404).json({ message: 'Police user not found' });
        }

        const profiles = await readJson(PROFILES_FILE);
        const profileData = sanitizeProfilePayload(req.body || {}, policeUser.name);

        const updatedProfile = {
            userId,
            ...profileData
        };

        const existingIndex = profiles.findIndex(item => Number(item.userId) === userId);
        if (existingIndex >= 0) {
            profiles[existingIndex] = updatedProfile;
        } else {
            profiles.push(updatedProfile);
        }

        await writeJson(PROFILES_FILE, profiles);
        return res.json(updatedProfile);
    } catch (error) {
        console.error('Error updating police profile:', error);
        return res.status(500).json({ message: 'Failed to update police profile' });
    }
});

app.get('/api/parking-slots', async (req, res) => {
    try {
        const parkingData = await readJson(PARKING_FILE);
        return res.json(parkingData);
    } catch (error) {
        console.error('Error loading parking data:', error);
        return res.status(500).json({ message: 'Failed to load parking data' });
    }
});

app.get('/api/emergency-vehicles', async (req, res) => {
    try {
        const vehicles = await readJson(EMERGENCY_FILE);
        const { normalizedVehicles, hasUpdates } = normalizeEmergencyVehicles(vehicles);

        if (hasUpdates) {
            await writeJson(EMERGENCY_FILE, normalizedVehicles);
        }

        return res.json(normalizedVehicles);
    } catch (error) {
        console.error('Error loading emergency vehicles:', error);
        return res.status(500).json({ message: 'Failed to load emergency vehicles' });
    }
});

app.post('/api/emergency-vehicles/reset-routes', async (req, res) => {
    try {
        const vehicles = await readJson(EMERGENCY_FILE);
        const { normalizedVehicles, hasUpdates } = resetEmergencyRoutes(vehicles);

        if (hasUpdates) {
            await writeJson(EMERGENCY_FILE, normalizedVehicles);
        }

        return res.json(normalizedVehicles);
    } catch (error) {
        console.error('Error resetting emergency routes:', error);
        return res.status(500).json({ message: 'Failed to reset emergency routes' });
    }
});

app.put('/api/emergency-vehicles/:id/clear-route', async (req, res) => {
    try {
        const vehicleId = req.params.id;
        const vehicles = await readJson(EMERGENCY_FILE);
        const { normalizedVehicles } = normalizeEmergencyVehicles(vehicles);

        const targetVehicle = normalizedVehicles.find(vehicle => String(vehicle.id) === String(vehicleId));
        if (!targetVehicle) {
            return res.status(404).json({ message: 'Vehicle not found' });
        }

        targetVehicle.route_cleared = true;
        targetVehicle.route_cleared_at = new Date().toISOString();

        await writeJson(EMERGENCY_FILE, normalizedVehicles);

        return res.json(targetVehicle);
    } catch (error) {
        console.error('Error clearing route:', error);
        return res.status(500).json({ message: 'Failed to update route status' });
    }
});

app.get('/api/congestion-controls', async (req, res) => {
    try {
        const [trafficAreas, controls] = await Promise.all([
            readJson(TRAFFIC_FILE),
            readJson(CONGESTION_FILE)
        ]);

        const { normalizedControls, hasUpdates } = normalizeCongestionControls(trafficAreas, controls);

        if (hasUpdates) {
            await writeJson(CONGESTION_FILE, normalizedControls);
        }

        return res.json(normalizedControls);
    } catch (error) {
        console.error('Error loading congestion controls:', error);
        return res.status(500).json({ message: 'Failed to load congestion controls' });
    }
});

app.put('/api/congestion-controls/:id/controlled', async (req, res) => {
    try {
        const areaId = String(req.params.id);
        const [trafficAreas, controls] = await Promise.all([
            readJson(TRAFFIC_FILE),
            readJson(CONGESTION_FILE)
        ]);

        const { normalizedControls } = normalizeCongestionControls(trafficAreas, controls);
        const target = normalizedControls.find(control => String(control.id) === areaId);

        if (!target) {
            return res.status(404).json({ message: 'Traffic area not found' });
        }

        target.controlled = true;
        target.controlled_at = new Date().toISOString();

        await writeJson(CONGESTION_FILE, normalizedControls);
        return res.json(target);
    } catch (error) {
        console.error('Error updating congestion control:', error);
        return res.status(500).json({ message: 'Failed to update congestion control' });
    }
});

app.get('/api/signal-controls', async (req, res) => {
    try {
        const controls = await readJson(SIGNAL_FILE);
        const { normalizedSignals, hasUpdates } = normalizeSignalControls(controls);

        if (hasUpdates) {
            await writeJson(SIGNAL_FILE, normalizedSignals);
        }

        return res.json(normalizedSignals);
    } catch (error) {
        console.error('Error loading signal controls:', error);
        return res.status(500).json({ message: 'Failed to load signal controls' });
    }
});

app.put('/api/signal-controls/:id/state', async (req, res) => {
    try {
        const signalId = String(req.params.id);
        const nextState = String(req.body?.state || '').toLowerCase();
        if (!['red', 'yellow', 'green'].includes(nextState)) {
            return res.status(400).json({ message: 'Invalid signal state' });
        }

        const controls = await readJson(SIGNAL_FILE);
        const { normalizedSignals } = normalizeSignalControls(controls);
        const target = normalizedSignals.find(signal => String(signal.id) === signalId);

        if (!target) {
            return res.status(404).json({ message: 'Signal not found' });
        }

        target.state = nextState;
        target.updated_at = new Date().toISOString();

        await writeJson(SIGNAL_FILE, normalizedSignals);
        return res.json(target);
    } catch (error) {
        console.error('Error updating signal state:', error);
        return res.status(500).json({ message: 'Failed to update signal state' });
    }
});

app.get('/api/road-blocks', async (req, res) => {
    try {
        const blocks = await readJson(ROADBLOCK_FILE);
        return res.json(Array.isArray(blocks) ? blocks : []);
    } catch (error) {
        console.error('Error loading road blocks:', error);
        return res.status(500).json({ message: 'Failed to load road blocks' });
    }
});

app.delete('/api/road-blocks/:id', async (req, res) => {
    try {
        const blockId = String(req.params.id);
        const blocks = await readJson(ROADBLOCK_FILE);
        const list = Array.isArray(blocks) ? blocks : [];
        const updated = list.filter(block => String(block.id) !== blockId);

        if (updated.length === list.length) {
            return res.status(404).json({ message: 'Road block not found' });
        }

        await writeJson(ROADBLOCK_FILE, updated);
        return res.json({ id: blockId, removed: true });
    } catch (error) {
        console.error('Error removing road block:', error);
        return res.status(500).json({ message: 'Failed to remove road block' });
    }
});

app.post('/api/road-blocks/reset-random', async (req, res) => {
    try {
        const minBlocks = 2;
        const maxBlocks = 5;
        const count = Math.floor(Math.random() * (maxBlocks - minBlocks + 1)) + minBlocks;
        const shuffled = [...ROADBLOCK_POOL].sort(() => Math.random() - 0.5);
        const selection = shuffled.slice(0, count);

        await writeJson(ROADBLOCK_FILE, selection);
        return res.json(selection);
    } catch (error) {
        console.error('Error resetting road blocks:', error);
        return res.status(500).json({ message: 'Failed to reset road blocks' });
    }
});

app.post('/api/congestion-controls/reset', async (req, res) => {
    try {
        const [trafficAreas, controls] = await Promise.all([
            readJson(TRAFFIC_FILE),
            readJson(CONGESTION_FILE)
        ]);

        const { normalizedControls } = normalizeCongestionControls(trafficAreas, controls);
        const resetControls = normalizedControls.map(control => ({
            ...control,
            controlled: false,
            controlled_at: null
        }));

        await writeJson(CONGESTION_FILE, resetControls);
        return res.json(resetControls);
    } catch (error) {
        console.error('Error resetting congestion controls:', error);
        return res.status(500).json({ message: 'Failed to reset congestion controls' });
    }
});

app.get('/api/traffic-violations', async (req, res) => {
    try {
        const category = req.query.category ? String(req.query.category).toLowerCase() : null;
        const reason = req.query.reason ? String(req.query.reason).toLowerCase() : null;
        
        let violations = await readJson(VIOLATION_FILE);
        violations = Array.isArray(violations) ? violations : [];

        if (category) {
            violations = violations.filter(v => String(v.category).toLowerCase() === category);
        }

        if (reason) {
            violations = violations.filter(v => String(v.reason).toLowerCase().includes(reason));
        }

        return res.json(violations);
    } catch (error) {
        console.error('Error loading traffic violations:', error);
        return res.status(500).json({ message: 'Failed to load traffic violations' });
    }
});

app.get('/api/traffic-violations/:id', async (req, res) => {
    try {
        const violationId = String(req.params.id);
        const violations = await readJson(VIOLATION_FILE);
        const list = Array.isArray(violations) ? violations : [];
        const violation = list.find(v => String(v.id) === violationId);

        if (!violation) {
            return res.status(404).json({ message: 'Violation not found' });
        }

        return res.json(violation);
    } catch (error) {
        console.error('Error loading violation:', error);
        return res.status(500).json({ message: 'Failed to load violation' });
    }
});

app.post('/api/traffic-violations', async (req, res) => {
    try {
        const { vehicleId, category, reason, location } = req.body || {};

        if (!vehicleId || !category || !reason || !location) {
            return res.status(400).json({ message: 'Missing required fields' });
        }

        const violations = await readJson(VIOLATION_FILE);
        const list = Array.isArray(violations) ? violations : [];
        
        const newViolation = {
            id: `VL-${String(list.length + 1).padStart(3, '0')}`,
            vehicleId: String(vehicleId),
            category: String(category),
            reason: String(reason),
            location: String(location),
            date: new Date().toISOString().split('T')[0],
            time: new Date().toISOString().split('T')[1].slice(0, 5),
            status: 'pending'
        };

        list.push(newViolation);
        await writeJson(VIOLATION_FILE, list);
        
        return res.status(201).json(newViolation);
    } catch (error) {
        console.error('Error creating violation:', error);
        return res.status(500).json({ message: 'Failed to create violation' });
    }
});

app.put('/api/traffic-violations/:id/status', async (req, res) => {
    try {
        const violationId = String(req.params.id);
        const newStatus = String(req.body?.status || 'pending').toLowerCase();

        if (!['pending', 'resolved', 'appealed'].includes(newStatus)) {
            return res.status(400).json({ message: 'Invalid status' });
        }

        const violations = await readJson(VIOLATION_FILE);
        const list = Array.isArray(violations) ? violations : [];
        const target = list.find(v => String(v.id) === violationId);

        if (!target) {
            return res.status(404).json({ message: 'Violation not found' });
        }

        target.status = newStatus;
        await writeJson(VIOLATION_FILE, list);
        
        return res.json(target);
    } catch (error) {
        console.error('Error updating violation status:', error);
        return res.status(500).json({ message: 'Failed to update violation status' });
    }
});

// ========== FEEDBACK API ==========
const FEEDBACK_FILE = path.join(DATA_DIR, 'feedbackData.json');

app.post('/api/feedback', async (req, res) => {
    try {
        const feedback = req.body;
        
        if (!feedback || !feedback.message) {
            return res.status(400).json({ message: 'Invalid feedback data' });
        }

        let feedbackList = [];
        try {
            feedbackList = await readJson(FEEDBACK_FILE);
        } catch {
            feedbackList = [];
        }

        if (!Array.isArray(feedbackList)) {
            feedbackList = [];
        }

        const newFeedback = {
            id: feedback.id || Date.now(),
            name: String(feedback.name || 'Anonymous'),
            email: String(feedback.email || 'Not provided'),
            type: String(feedback.type || 'other'),
            rating: parseInt(feedback.rating) || 5,
            message: String(feedback.message),
            timestamp: feedback.timestamp || new Date().toISOString(),
            userRole: String(feedback.userRole || 'guest'),
            userEmail: String(feedback.userEmail || 'guest')
        };

        feedbackList.push(newFeedback);
        await writeJson(FEEDBACK_FILE, feedbackList);

        console.log('📝 Feedback received:', newFeedback);
        return res.status(201).json({ message: 'Thank you for your feedback!', feedback: newFeedback });
    } catch (error) {
        console.error('Error submitting feedback:', error);
        return res.status(500).json({ message: 'Failed to submit feedback' });
    }
});

app.get('/api/feedback', async (req, res) => {
    try {
        let feedbackList = [];
        try {
            feedbackList = await readJson(FEEDBACK_FILE);
        } catch {
            feedbackList = [];
        }

        const limit = parseInt(req.query.limit) || 100;
        const filtered = Array.isArray(feedbackList) ? feedbackList.slice(-limit) : [];

        return res.json({
            total: filtered.length,
            feedback: filtered
        });
    } catch (error) {
        console.error('Error fetching feedback:', error);
        return res.status(500).json({ message: 'Failed to fetch feedback' });
    }
});

app.get('/api/feedback/stats', async (req, res) => {
    try {
        let feedbackList = [];
        try {
            feedbackList = await readJson(FEEDBACK_FILE);
        } catch {
            feedbackList = [];
        }

        if (!Array.isArray(feedbackList)) {
            feedbackList = [];
        }

        const byType = {};
        let totalRating = 0;
        
        feedbackList.forEach(f => {
            byType[f.type] = (byType[f.type] || 0) + 1;
            totalRating += (parseInt(f.rating) || 5);
        });

        const avgRating = feedbackList.length > 0 ? (totalRating / feedbackList.length).toFixed(2) : 0;

        return res.json({
            total: feedbackList.length,
            avgRating: parseFloat(avgRating),
            byType
        });
    } catch (error) {
        console.error('Error fetching feedback stats:', error);
        return res.status(500).json({ message: 'Failed to fetch feedback stats' });
    }
});

// User Profile APIs
app.get('/api/user-profile/:userId', async (req, res) => {
    try {
        const userId = parseInt(req.params.userId);
        console.log('[PROFILE] Loading profile for user:', userId);
        
        let profiles = await readJson(USER_PROFILES_FILE);
        let profile = profiles.find(p => p.userId === userId);

        if (!profile) {
            // Get user info from users.json
            const users = await readJson(USERS_FILE);
            const user = users.find(u => u.id === userId);
            
            profile = {
                userId: userId,
                name: user ? user.name : 'User',
                profilePhoto: '',
                numberOfVehicles: 0,
                vehicles: []
            };

            profiles.push(profile);
            await writeJson(USER_PROFILES_FILE, profiles);
        }

        console.log('[PROFILE] Profile data:', profile);
        res.json(profile);
    } catch (error) {
        console.error('[PROFILE] Error loading profile:', error);
        res.status(500).json({ message: 'Failed to load profile' });
    }
});

app.put('/api/user-profile/:userId', async (req, res) => {
    try {
        const userId = parseInt(req.params.userId);
        const { name, numberOfVehicles, profilePhoto } = req.body;

        console.log('[PROFILE] Updating profile for user:', userId);

        let profiles = await readJson(USER_PROFILES_FILE);
        let profile = profiles.find(p => p.userId === userId);

        if (!profile) {
            const users = await readJson(USERS_FILE);
            const user = users.find(u => u.id === userId);
            
            profile = {
                userId: userId,
                name: user ? user.name : 'User',
                profilePhoto: '',
                numberOfVehicles: 0,
                vehicles: []
            };
            profiles.push(profile);
        }

        if (name) profile.name = name;
        if (numberOfVehicles !== undefined) profile.numberOfVehicles = numberOfVehicles;
        if (profilePhoto !== undefined) profile.profilePhoto = profilePhoto;

        await writeJson(USER_PROFILES_FILE, profiles);
        console.log('[PROFILE] Profile updated successfully');
        res.json(profile);
    } catch (error) {
        console.error('[PROFILE] Error updating profile:', error);
        res.status(500).json({ message: 'Failed to update profile' });
    }
});

app.post('/api/user-profile/:userId/vehicles', async (req, res) => {
    try {
        const userId = parseInt(req.params.userId);
        const { vehicleId, vehicleType, make, model, registrationNumber } = req.body;

        console.log('[PROFILE] Adding vehicle for user:', userId);

        let profiles = await readJson(USER_PROFILES_FILE);
        let profile = profiles.find(p => p.userId === userId);

        if (!profile) {
            const users = await readJson(USERS_FILE);
            const user = users.find(u => u.id === userId);
            profile = {
                userId: userId,
                name: user ? user.name : 'User',
                profilePhoto: '',
                numberOfVehicles: 0,
                vehicles: []
            };
            profiles.push(profile);
        }

        const newVehicle = {
            vehicleId: vehicleId,
            vehicleType: vehicleType,
            make: make || '',
            model: model || '',
            registrationNumber: registrationNumber || vehicleId,
            documents: {}
        };

        profile.vehicles = profile.vehicles || [];
        profile.vehicles.push(newVehicle);
        profile.numberOfVehicles = profile.vehicles.length;

        await writeJson(USER_PROFILES_FILE, profiles);
        console.log('[PROFILE] Vehicle added successfully');
        res.json(profile);
    } catch (error) {
        console.error('[PROFILE] Error adding vehicle:', error);
        res.status(500).json({ message: 'Failed to add vehicle' });
    }
});

app.delete('/api/user-profile/:userId/vehicles/:vehicleId', async (req, res) => {
    try {
        const userId = parseInt(req.params.userId);
        const { vehicleId } = req.params;

        console.log('[PROFILE] Deleting vehicle:', vehicleId, 'for user:', userId);

        let profiles = await readJson(USER_PROFILES_FILE);
        let profile = profiles.find(p => p.userId === userId);

        if (profile && profile.vehicles) {
            profile.vehicles = profile.vehicles.filter(v => v.vehicleId !== vehicleId);
            profile.numberOfVehicles = profile.vehicles.length;
            
            await writeJson(USER_PROFILES_FILE, profiles);
            console.log('[PROFILE] Vehicle deleted successfully');
        }

        res.json(profile);
    } catch (error) {
        console.error('[PROFILE] Error deleting vehicle:', error);
        res.status(500).json({ message: 'Failed to delete vehicle' });
    }
});

app.post('/api/user-profile/:userId/vehicles/:vehicleId/documents', async (req, res) => {
    try {
        const userId = parseInt(req.params.userId);
        const { vehicleId } = req.params;
        const { documentType, fileName, fileData, uploadDate, expiryDate } = req.body;

        console.log('[PROFILE] Uploading document for vehicle:', vehicleId, 'type:', documentType);

        let profiles = await readJson(USER_PROFILES_FILE);
        let profile = profiles.find(p => p.userId === userId);

        if (profile && profile.vehicles) {
            let vehicle = profile.vehicles.find(v => v.vehicleId === vehicleId);
            
            if (vehicle) {
                if (!vehicle.documents) {
                    vehicle.documents = {};
                }

                vehicle.documents[documentType] = {
                    fileName: fileName,
                    uploadDate: uploadDate || new Date().toISOString().split('T')[0],
                    expiryDate: expiryDate || '',
                    verified: false,
                    fileData: fileData // Store file data as base64
                };

                await writeJson(USER_PROFILES_FILE, profiles);
                console.log('[PROFILE] Document uploaded successfully');
            }
        }

        res.json(profile);
    } catch (error) {
        console.error('[PROFILE] Error uploading document:', error);
        res.status(500).json({ message: 'Failed to upload document' });
    }
});

app.get('*', (req, res) => {
    res.sendFile(path.join(ROOT_DIR, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Smart Traffic server running at http://localhost:${PORT}`);
});
