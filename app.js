const { useState, useEffect, useRef } = React;

// Check Authentication
(function() {
    const session = getCurrentSession();
    if (!session) {
        window.location.href = 'login.html';
        return;
    }
})();

// Main App Component
function App() {
    const [currentPage, setCurrentPage] = useState('home');
    const [menuOpen, setMenuOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [userSession, setUserSession] = useState(null);
    const [showFeedback, setShowFeedback] = useState(false);
    const [userProfile, setUserProfile] = useState(null);

    // Fetch User Profile
    useEffect(() => {
        const fetchUserProfile = async () => {
            const session = getCurrentSession();
            if (session) {
                try {
                    const response = await fetch(`/api/user-profile/${session.id}`);
                    if (response.ok) {
                        const profile = await response.json();
                        setUserProfile(profile);
                    }
                } catch (error) {
                    console.error('Error fetching user profile:', error);
                }
            }
        };
        fetchUserProfile();
    }, []);

    // Callback to refresh user profile
    const refreshUserProfile = async () => {
        const session = getCurrentSession();
        if (session) {
            try {
                const response = await fetch(`/api/user-profile/${session.id}`);
                if (response.ok) {
                    const profile = await response.json();
                    setUserProfile(profile);
                }
            } catch (error) {
                console.error('Error refreshing user profile:', error);
            }
        }
    };

    // Notification Generator
    useEffect(() => {
        const notificationTypes = [
            { type: 'warning', title: 'Traffic Alert', message: 'Heavy congestion detected on MG Road' },
            { type: 'danger', title: 'Accident Detected', message: 'Vehicle collision on Silk Board Junction' },
            { type: 'success', title: 'Route Cleared', message: 'Emergency vehicle has passed through Hebbal' },
            { type: 'warning', title: 'Road Block', message: 'Construction work on Electronic City Flyover' },
            { type: 'danger', title: 'Ambulance Approaching', message: 'Emergency vehicle en route to Victoria Hospital' },
            { type: 'success', title: 'Traffic Update', message: 'Congestion reduced in Koramangala area' }
        ];

        const interval = setInterval(() => {
            const randomNotification = notificationTypes[Math.floor(Math.random() * notificationTypes.length)];
            const newNotification = {
                id: Date.now(),
                ...randomNotification,
                time: new Date().toLocaleTimeString()
            };
            setNotifications(prev => [newNotification, ...prev].slice(0, 5));
        }, 8000);

        return () => clearInterval(interval);
    }, []);

    const removeNotification = (id) => {
        setNotifications(prev => prev.filter(n => n.id !== id));
    };

    return (
        <div className="app">
            <Navbar
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
                menuOpen={menuOpen}
                setMenuOpen={setMenuOpen}
                userSession={userSession}
                notifications={notifications}
                removeNotification={removeNotification}
                setShowFeedback={setShowFeedback}
                userProfile={userProfile}
            />
            <div className="main-wrapper">
                <div className="container">
                    {currentPage === 'home' && <HomePage />}
                    {currentPage === 'traffic-map' && <TrafficMapPage />}
                    {currentPage === 'route-planner' && <RoutePlannerPage />}
                    {currentPage === 'emergency' && <EmergencyPage />}
                    {currentPage === 'smart-parking' && <SmartParkingPage />}
                    {currentPage === 'analytics' && <AnalyticsPage />}
                    {currentPage === 'profile' && <ProfilePage refreshUserProfile={refreshUserProfile} />}
                </div>
            </div>
            <FeedbackModal isOpen={showFeedback} onClose={() => setShowFeedback(false)} />
        </div>
    );
}

// Navbar Component
function Navbar({ currentPage, setCurrentPage, menuOpen, setMenuOpen, userSession, notifications, removeNotification, setShowFeedback, userProfile }) {
    const session = getCurrentSession();
    const [showNotifications, setShowNotifications] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        if (!showNotifications) {
            setUnreadCount(notifications.length);
        }
    }, [notifications, showNotifications]);

    const toggleNotifications = () => {
        const nextState = !showNotifications;
        setShowNotifications(nextState);
        if (nextState) {
            setUnreadCount(0);
        }
    };

    const menuItems = [
        { id: 'home', label: 'Home', icon: 'fa-home' },
        { id: 'traffic-map', label: 'Traffic Map', icon: 'fa-map-marked-alt' },
        { id: 'route-planner', label: 'Route Planner', icon: 'fa-route' },
        { id: 'emergency', label: 'Emergency Alerts', icon: 'fa-exclamation-triangle' },
        { id: 'smart-parking', label: 'Smart Parking', icon: 'fa-parking' },
        { id: 'analytics', label: 'Analytics', icon: 'fa-chart-bar' },
        { id: 'profile', label: 'My Profile', icon: 'fa-user-circle' }
    ];

    return (
        <>
            <div className={`sidebar-overlay ${menuOpen ? 'active' : ''}`} onClick={() => setMenuOpen(false)}></div>
            <nav className={`sidebar ${menuOpen ? 'active' : ''}`}>
                <div className="sidebar-header">
                    <div className="logo">
                        <i className="fas fa-traffic-light"></i>
                        <span>Smart Traffic AI</span>
                    </div>
                    <div className="menu-toggle sidebar-close" onClick={() => setMenuOpen(!menuOpen)}>
                        <i className="fas fa-times"></i>
                    </div>
                </div>
                <ul className="nav-menu">
                {menuItems.map(item => (
                    <li 
                        key={item.id}
                        className={currentPage === item.id ? 'active' : ''}
                        onClick={() => {
                            setCurrentPage(item.id);
                            setMenuOpen(false);
                        }}
                    >
                        {item.id === 'profile' && userProfile?.profilePhoto ? (
                            <img src={userProfile.profilePhoto} className="menu-profile-photo" alt="Profile" />
                        ) : (
                            <i className={`fas ${item.icon}`}></i>
                        )}
                        {' '}{item.label}
                    </li>
                ))}
                <li>
                    <button 
                        className="feedback-navbar-btn"
                        onClick={() => setShowFeedback && setShowFeedback(true)}
                        title="Share your feedback"
                    >
                        <i className="fas fa-comments"></i> Feedback
                    </button>
                </li>
            </ul>
        </nav>
        <div className="mobile-header">
            <div className="logo">
                <i className="fas fa-traffic-light"></i>
                <span>Smart Traffic AI</span>
            </div>
            <div className="header-actions">
                {session && (
                    <button 
                        onClick={() => logout()}
                        className="logout-btn"
                        title="Logout"
                    >
                        <i className="fas fa-sign-out-alt"></i>
                    </button>
                )}
                <div className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)}>
                    <i className={`fas ${menuOpen ? 'fa-times' : 'fa-bars'}`}></i>
                </div>
            </div>
        </div>
        {session && (
            <div className="top-right-logout">
                <button 
                    onClick={() => logout()}
                    className="logout-btn"
                    title="Logout"
                >
                    <i className="fas fa-sign-out-alt"></i> Logout
                </button>
            </div>
        )}
        </>
    );
}

// Notification Panel Component
function NotificationPanel({ notifications, removeNotification }) {
    return (
        <div className="notifications-panel">
            {notifications.map(notification => (
                <div key={notification.id} className={`notification ${notification.type}`}>
                    <div className="notification-header">
                        <div>
                            <div className="notification-title">
                                <i className={`fas ${notification.type === 'danger' ? 'fa-exclamation-circle' : notification.type === 'warning' ? 'fa-exclamation-triangle' : 'fa-check-circle'}`}></i>
                                {' '}{notification.title}
                            </div>
                            <div className="notification-time">{notification.time}</div>
                        </div>
                        <button className="notification-close" onClick={() => removeNotification(notification.id)}>
                            <i className="fas fa-times"></i>
                        </button>
                    </div>
                    <div className="notification-body">{notification.message}</div>
                </div>
            ))}
        </div>
    );
}

// Home Page Component
function HomePage() {
    const [dashboardData, setDashboardData] = useState({
        highTrafficAreas: 0,
        emergencyVehicles: 0,
        avgTravelTime: '0 mins'
    });

    useEffect(() => {
        // Simulate loading dashboard data
        Promise.all([
            fetch('data/trafficData.json').then(r => r.json()),
            fetch('data/emergencyData.json').then(r => r.json())
        ]).then(([traffic, emergency]) => {
            const highTraffic = traffic.filter(t => t.traffic_level === 'High').length;
            const activeEmergency = emergency.filter(e => e.status === 'active').length;
            const avgSpeed = traffic.reduce((acc, t) => acc + t.average_speed, 0) / traffic.length;
            const avgTime = Math.round(60 / avgSpeed * 10);

            setDashboardData({
                highTrafficAreas: highTraffic,
                emergencyVehicles: activeEmergency,
                avgTravelTime: `${avgTime} mins`
            });
        });
    }, []);

    return (
        <div>
            <div className="page-header">
                <h1>Smart Traffic Management Dashboard</h1>
                <p>Real-time traffic monitoring and intelligent route optimization</p>
            </div>

            <div className="dashboard-cards">
                <div className="card">
                    <div className="card-icon" style={{color: '#ff4444'}}>
                        <i className="fas fa-exclamation-triangle"></i>
                    </div>
                    <div className="card-title">High Traffic Areas</div>
                    <div className="card-value">{dashboardData.highTrafficAreas}</div>
                    <div className="card-subtitle">Critical congestion zones</div>
                </div>

                <div className="card">
                    <div className="card-icon" style={{color: '#00d4ff'}}>
                        <i className="fas fa-ambulance"></i>
                    </div>
                    <div className="card-title">Active Emergency Vehicles</div>
                    <div className="card-value">{dashboardData.emergencyVehicles}</div>
                    <div className="card-subtitle">Priority routing enabled</div>
                </div>

                <div className="card">
                    <div className="card-icon" style={{color: '#ffd700'}}>
                        <i className="fas fa-clock"></i>
                    </div>
                    <div className="card-title">Average City Travel Time</div>
                    <div className="card-value">{dashboardData.avgTravelTime}</div>
                    <div className="card-subtitle">Per 10 km distance</div>
                </div>
            </div>

            <div className="traffic-legend">
                <h3 style={{width: '100%', marginBottom: '1rem'}}>Traffic Level Indicators</h3>
                <div className="legend-item">
                    <div className="legend-color low"></div>
                    <span>Low Traffic (0-30%)</span>
                </div>
                <div className="legend-item">
                    <div className="legend-color medium"></div>
                    <span>Medium Traffic (31-70%)</span>
                </div>
                <div className="legend-item">
                    <div className="legend-color high"></div>
                    <span>High Traffic (71-100%)</span>
                </div>
            </div>

            <FeedbackSummary />
        </div>
    );
}

// Traffic Map Page Component
function TrafficMapPage() {
    const mapRef = useRef(null);
    const mapInstanceRef = useRef(null);
    const [trafficData, setTrafficData] = useState([]);

    useEffect(() => {
        fetch('data/trafficData.json')
            .then(r => r.json())
            .then(data => setTrafficData(data));
    }, []);

    useEffect(() => {
        if (trafficData.length > 0 && !mapInstanceRef.current) {
            // Initialize map
            const map = L.map(mapRef.current).setView([12.9716, 77.5946], 12);
            
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '© OpenStreetMap contributors'
            }).addTo(map);

            mapInstanceRef.current = map;

            // Add traffic markers
            trafficData.forEach(location => {
                const color = location.traffic_level === 'High' ? '#ff4444' : 
                             location.traffic_level === 'Medium' ? '#ffd700' : '#00ff88';
                
                const circle = L.circle([location.lat, location.lng], {
                    color: color,
                    fillColor: color,
                    fillOpacity: 0.4,
                    radius: 500
                }).addTo(map);

                circle.bindPopup(`
                    <div style="color: #0a0e27; font-weight: bold;">
                        <h3 style="margin-bottom: 10px;">${location.area}</h3>
                        <p><strong>Traffic Level:</strong> ${location.traffic_level}</p>
                        <p><strong>Vehicle Count:</strong> ${location.vehicle_count}</p>
                        <p><strong>Average Speed:</strong> ${location.average_speed} km/h</p>
                        <p><strong>Congestion:</strong> ${location.congestion_percentage}%</p>
                    </div>
                `);
            });
        }

        return () => {
            if (mapInstanceRef.current) {
                mapInstanceRef.current.remove();
                mapInstanceRef.current = null;
            }
        };
    }, [trafficData]);

    return (
        <div>
            <div className="page-header">
                <h1>Live Traffic Map</h1>
                <p>Real-time traffic congestion monitoring across the city</p>
            </div>

            <div className="traffic-legend">
                <div className="legend-item">
                    <div className="legend-color low"></div>
                    <span>Low Traffic</span>
                </div>
                <div className="legend-item">
                    <div className="legend-color medium"></div>
                    <span>Medium Traffic</span>
                </div>
                <div className="legend-item">
                    <div className="legend-color high"></div>
                    <span>High Traffic</span>
                </div>
            </div>

            <div className="map-container">
                <div id="map" ref={mapRef}></div>
            </div>
        </div>
    );
}

// Route Planner Page Component
function RoutePlannerPage() {
    const [routes, setRoutes] = useState([]);
    const [trafficData, setTrafficData] = useState([]);
    const [transportData, setTransportData] = useState([]);
    const [source, setSource] = useState('');
    const [destination, setDestination] = useState('');
    const [routePreference, setRoutePreference] = useState('fastest');
    const [womenSafetyMode, setWomenSafetyMode] = useState(false);
    const [routeResult, setRouteResult] = useState(null);
    const [locations, setLocations] = useState([]);
    const [transportOptions, setTransportOptions] = useState([]);
    const [comparison, setComparison] = useState(null);
    const [summary, setSummary] = useState(null);
    const [nearestStops, setNearestStops] = useState([]);
    const [isCalculating, setIsCalculating] = useState(false);

    const routeMapRef = useRef(null);
    const routeMapInstanceRef = useRef(null);
    const routeLayerRef = useRef(null);
    const markerLayerRef = useRef(null);

    const TRANSIT_STOPS = [
        { id: 'BUS-MG', name: 'MG Road Bus Stop', type: 'Bus', lat: 12.9754, lng: 77.6048 },
        { id: 'BUS-SILK', name: 'Silk Board Bus Hub', type: 'Bus', lat: 12.9176, lng: 77.6231 },
        { id: 'BUS-HEBBAL', name: 'Hebbal Bus Station', type: 'Bus', lat: 13.0355, lng: 77.5966 },
        { id: 'BUS-KORA', name: 'Koramangala Bus Stop', type: 'Bus', lat: 12.9348, lng: 77.6241 },
        { id: 'METRO-MG', name: 'MG Road Metro', type: 'Metro', lat: 12.9758, lng: 77.6052 },
        { id: 'METRO-IND', name: 'Indiranagar Metro', type: 'Metro', lat: 12.9781, lng: 77.6408 },
        { id: 'METRO-WHITE', name: 'Whitefield Metro', type: 'Metro', lat: 12.9695, lng: 77.7495 },
        { id: 'METRO-JAYA', name: 'Jayanagar Metro', type: 'Metro', lat: 12.9281, lng: 77.5837 }
    ];

    useEffect(() => {
        Promise.all([
            fetch('data/routesData.json').then(r => r.json()),
            fetch('data/trafficData.json').then(r => r.json()),
            fetch('data/transportData.json').then(r => r.json())
        ]).then(([routesData, trafficRows, transportRows]) => {
            setRoutes(routesData);
            setTrafficData(trafficRows);
            setTransportData(transportRows);
            setLocations(trafficRows.map(t => t.area));
        });
    }, []);

    useEffect(() => {
        if (!routeResult || !routeMapRef.current) {
            return;
        }

        const initializeAndDrawMap = async () => {
            try {
                if (routeMapInstanceRef.current) {
                    routeMapInstanceRef.current.remove();
                    routeMapInstanceRef.current = null;
                }

                const mapContainer = routeMapRef.current;
                if (!mapContainer) return;

                if (!window.L) {
                    console.error('Leaflet not loaded');
                    return;
                }

                const map = L.map(mapContainer, { 
                    zoomControl: true,
                    attributionControl: true
                }).setView([12.9716, 77.5946], 11);

                L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                    attribution: '© OpenStreetMap contributors',
                    maxZoom: 19,
                    minZoom: 5
                }).addTo(map);

                routeMapInstanceRef.current = map;
                routeLayerRef.current = L.layerGroup().addTo(map);
                markerLayerRef.current = L.layerGroup().addTo(map);

                scheduleRouteDrawing(map);
            } catch (error) {
                console.error('[MAP] Initialization error:', error);
            }
        };

        const timeoutId = setTimeout(initializeAndDrawMap, 50);
        return () => clearTimeout(timeoutId);
    }, [routeResult]);

    const scheduleRouteDrawing = (map) => {
        setTimeout(() => {
            drawRouteOnMap(map);
        }, 100);
    };

    const drawRouteOnMap = (map) => {
        try {
            if (!routeResult?.route_points || routeResult.route_points.length === 0) {
                console.warn('[MAP] No route points available');
                return;
            }

            if (!routeLayerRef.current || !markerLayerRef.current) {
                console.warn('[MAP] Layer groups not initialized');
                return;
            }

            routeLayerRef.current.clearLayers();
            markerLayerRef.current.clearLayers();

            const routeLatLngs = routeResult.route_points.map(point => [point.lat, point.lng]);
            console.log('[MAP] Drawing route with points:', routeLatLngs.length, 'Color:', routeResult.route_color);

            const routeLine = L.polyline(routeLatLngs, {
                color: routeResult.route_color || '#1e90ff',
                weight: 8,
                opacity: 1,
                lineCap: 'round',
                lineJoin: 'round',
                className: 'route-animated-line',
                smoothFactor: 1.0
            }).addTo(routeLayerRef.current);

            const sourcePoint = routeResult.route_points[0];
            const destinationPoint = routeResult.route_points[routeResult.route_points.length - 1];

            L.marker([sourcePoint.lat, sourcePoint.lng], {
                title: 'Source',
                icon: L.icon({
                    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
                    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
                    iconSize: [25, 41],
                    iconAnchor: [12, 41],
                    popupAnchor: [1, -34],
                    shadowSize: [41, 41]
                })
            }).addTo(markerLayerRef.current)
                .bindPopup(`<strong>Source:</strong> ${source}`);

            L.marker([destinationPoint.lat, destinationPoint.lng], {
                title: 'Destination',
                icon: L.icon({
                    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
                    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
                    iconSize: [25, 41],
                    iconAnchor: [12, 41],
                    popupAnchor: [1, -34],
                    shadowSize: [41, 41]
                })
            }).addTo(markerLayerRef.current)
                .bindPopup(`<strong>Destination:</strong> ${destination}`);

            nearestStops.forEach(stop => {
                const stopColor = stop.type === 'Metro' ? '#9d7dff' : '#00d4ff';
                L.circleMarker([stop.lat, stop.lng], {
                    radius: 7,
                    color: stopColor,
                    fillColor: stopColor,
                    fillOpacity: 0.85,
                    weight: 2,
                    title: `${stop.type} Stop`
                }).addTo(markerLayerRef.current)
                    .bindPopup(`<strong>${stop.type} Stop:</strong> ${stop.name}`);
            });

            try {
                const bounds = routeLine.getBounds();
                if (bounds && bounds.isValid && bounds.isValid()) {
                    map.fitBounds(bounds, { padding: [50, 50], maxZoom: 15 });
                }
            } catch (boundsError) {
                console.warn('[MAP] Bounds calculation failed:', boundsError);
            }

            console.log('[MAP] Route drawn successfully');
        } catch (error) {
            console.error('[MAP] Route drawing error:', error);
        }
    };

    const getLocationByName = (name) => trafficData.find(area => area.area === name);

    const parseDistanceKm = (distance) => Number(String(distance).replace(/[^0-9.]/g, '')) || 0;

    const parseMinutes = (time) => Number(String(time).replace(/[^0-9.]/g, '')) || 0;

    const formatMinutes = (minutes) => `${Math.max(1, Math.round(minutes))} mins`;

    const formatDistance = (km) => `${Math.max(0.5, km).toFixed(1)} km`;

    const getTrafficPenalty = (level) => {
        if (level === 'High') {
            return 1.25;
        }
        if (level === 'Medium') {
            return 1.1;
        }
        return 1;
    };

    const getAreaSafetyProfile = (areaName) => {
        const area = trafficData.find(item => item.area === areaName);
        const level = area ? area.traffic_level : 'Medium';
        const congestion = area ? area.congestion_percentage : 50;

        let crowd = 70;
        if (level === 'Low') {
            crowd = 45;
        } else if (level === 'High') {
            crowd = 85;
        }

        const lighting = Math.max(40, 95 - Math.floor(congestion / 2));
        const monitored = level === 'High' ? 88 : level === 'Medium' ? 78 : 62;

        return { crowd, lighting, monitored };
    };

    const buildFallbackPoints = (start, end) => {
        const midLat = (start.lat + end.lat) / 2;
        const midLng = (start.lng + end.lng) / 2;
        return [
            { lat: start.lat, lng: start.lng },
            { lat: midLat + 0.012, lng: midLng - 0.01 },
            { lat: midLat - 0.006, lng: midLng + 0.014 },
            { lat: end.lat, lng: end.lng }
        ];
    };

    const getDistanceBetween = (p1, p2) => {
        const toRadians = (value) => (value * Math.PI) / 180;
        const r = 6371;
        const dLat = toRadians(p2.lat - p1.lat);
        const dLng = toRadians(p2.lng - p1.lng);
        const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRadians(p1.lat)) * Math.cos(toRadians(p2.lat)) * Math.sin(dLng / 2) ** 2;
        return r * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    };

    const buildRouteBase = () => {
        const direct = routes.find(item => item.source === source && item.destination === destination);
        const reverse = routes.find(item => item.source === destination && item.destination === source);

        if (direct) {
            return {
                points: direct.route_points,
                distanceKm: parseDistanceKm(direct.distance),
                timeMin: parseMinutes(direct.estimated_time),
                trafficLevel: direct.traffic_level
            };
        }

        if (reverse) {
            return {
                points: [...reverse.route_points].reverse(),
                distanceKm: parseDistanceKm(reverse.distance),
                timeMin: parseMinutes(reverse.estimated_time),
                trafficLevel: reverse.traffic_level
            };
        }

        const start = getLocationByName(source);
        const end = getLocationByName(destination);
        if (!start || !end) {
            return null;
        }

        const straightDistance = getDistanceBetween(start, end);
        const trafficPenalty = getTrafficPenalty(start.traffic_level || 'Medium');

        return {
            points: buildFallbackPoints(start, end),
            distanceKm: Number((straightDistance * 1.2).toFixed(1)),
            timeMin: Math.round((straightDistance / 0.45) * trafficPenalty),
            trafficLevel: start.traffic_level || 'Medium'
        };
    };

    const applyRoutePreference = (baseRoute) => {
        const preference = womenSafetyMode ? 'women-safety' : routePreference;
        const sourceProfile = getAreaSafetyProfile(source);
        const destinationProfile = getAreaSafetyProfile(destination);
        const averageSafety = Math.round((
            sourceProfile.crowd + sourceProfile.lighting + sourceProfile.monitored +
            destinationProfile.crowd + destinationProfile.lighting + destinationProfile.monitored
        ) / 6);

        let adjustedDistance = baseRoute.distanceKm;
        let adjustedTime = baseRoute.timeMin;
        let routeColor = '#1e90ff';
        let routeLabel = 'Fastest Route';
        let safetyScore = Math.min(96, averageSafety);
        let safetyNotes = ['Monitored intersections prioritized.'];

        if (preference === 'shortest') {
            adjustedDistance = Number((baseRoute.distanceKm * 0.9).toFixed(1));
            adjustedTime = Math.round(baseRoute.timeMin * 1.08);
            routeColor = '#FFD700';
            routeLabel = 'Shortest Distance Route';
            safetyScore = Math.max(55, averageSafety - 8);
            safetyNotes = ['Shortest links selected to reduce travel distance.'];
        }

        if (preference === 'women-safety') {
            adjustedDistance = Number((baseRoute.distanceKm * 1.12).toFixed(1));
            adjustedTime = Math.round(baseRoute.timeMin * 1.18);
            routeColor = '#00FF66';
            routeLabel = 'Women Safety Route';
            safetyScore = Math.min(98, averageSafety + 14);
            safetyNotes = [
                'Avoided low-light segments.',
                'Avoided low-crowd zones.',
                'Preferred well-lit and monitored junctions.'
            ];
        }

        return {
            ...baseRoute,
            distanceKm: adjustedDistance,
            timeMin: adjustedTime,
            routeColor,
            routeLabel,
            safetyScore,
            safetyNotes
        };
    };

    const findNearestStopsForRoute = (sourceArea, destinationArea) => {
        const start = getLocationByName(sourceArea);
        const end = getLocationByName(destinationArea);
        if (!start || !end) {
            return [];
        }

        const nearestForPoint = (point, type) => {
            return TRANSIT_STOPS
                .filter(stop => stop.type === type)
                .map(stop => ({
                    ...stop,
                    distanceFromPoint: getDistanceBetween(point, stop)
                }))
                .sort((a, b) => a.distanceFromPoint - b.distanceFromPoint)[0];
        };

        const selectedStops = [
            nearestForPoint(start, 'Bus'),
            nearestForPoint(end, 'Bus'),
            nearestForPoint(start, 'Metro'),
            nearestForPoint(end, 'Metro')
        ].filter(Boolean);

        const byId = new Map();
        selectedStops.forEach(stop => byId.set(stop.id, stop));
        return Array.from(byId.values());
    };

    const buildTransportOptions = (distanceKm, privateTimeMin) => {
        const activeTransportCount = transportData.filter(item => item.status !== 'full').length;
        const capacityFactor = activeTransportCount >= 5 ? 0.95 : 1.1;

        const options = [
            {
                type: 'Bus',
                icon: 'fa-bus',
                fare: Math.max(18, Math.round(distanceKm * 3.8)),
                timeMin: Math.round(privateTimeMin * 1.35 * capacityFactor),
                distanceKm: Number((distanceKm * 1.08).toFixed(1))
            },
            {
                type: 'Metro',
                icon: 'fa-train',
                fare: Math.max(25, Math.round(distanceKm * 3.2)),
                timeMin: Math.round(privateTimeMin * 0.88 * capacityFactor),
                distanceKm: Number((distanceKm * 1.02).toFixed(1))
            },
            {
                type: 'Auto',
                icon: 'fa-car-side',
                fare: Math.max(45, Math.round(distanceKm * 15.5 + 20)),
                timeMin: Math.round(privateTimeMin * 1.1),
                distanceKm: Number((distanceKm * 1.05).toFixed(1))
            },
            {
                type: 'Cab',
                icon: 'fa-taxi',
                fare: Math.max(70, Math.round(distanceKm * 17 + 35)),
                timeMin: Math.round(privateTimeMin * 0.98),
                distanceKm: Number((distanceKm * 1.03).toFixed(1))
            }
        ];

        return options.map(option => ({
            ...option,
            estimatedTime: formatMinutes(option.timeMin),
            distance: formatDistance(option.distanceKm)
        }));
    };

    const buildComparison = (privateRoute, publicOptions) => {
        const fastestPublic = [...publicOptions].sort((a, b) => a.timeMin - b.timeMin)[0];
        const privateFuelCost = Math.max(55, Math.round(privateRoute.distanceKm * 9.5));
        const timeDiff = Math.abs(privateRoute.timeMin - fastestPublic.timeMin);
        const fastestOption = privateRoute.timeMin <= fastestPublic.timeMin
            ? 'Private Transport'
            : fastestPublic.type;

        return {
            private: {
                distance: formatDistance(privateRoute.distanceKm),
                estimatedTime: formatMinutes(privateRoute.timeMin),
                fuelCost: `₹${privateFuelCost}`
            },
            public: {
                label: fastestPublic.type,
                distance: fastestPublic.distance,
                estimatedTime: fastestPublic.estimatedTime,
                fare: `₹${fastestPublic.fare}`
            },
            timeDifference: formatMinutes(timeDiff),
            fastestOption
        };
    };

    const calculateRoute = () => {
        if (!source || !destination) {
            alert('Please select both source and destination');
            return;
        }

        if (source === destination) {
            alert('Source and destination should be different');
            return;
        }

        const baseRoute = buildRouteBase();
        if (!baseRoute) {
            alert('Unable to calculate route for selected locations');
            return;
        }

        setIsCalculating(true);

        setTimeout(() => {
            console.log('[ROUTE] Calculating route from', source, 'to', destination);
            console.log('[ROUTE] Preference:', womenSafetyMode ? 'women-safety' : routePreference);

            const selectedRoute = applyRoutePreference(baseRoute);
            const routePayload = {
                source,
                destination,
                route_points: selectedRoute.points,
                distance: formatDistance(selectedRoute.distanceKm),
                estimated_time: formatMinutes(selectedRoute.timeMin),
                traffic_level: selectedRoute.trafficLevel,
                route_type: selectedRoute.routeLabel,
                route_color: selectedRoute.routeColor,
                safety_score: selectedRoute.safetyScore,
                safety_notes: selectedRoute.safetyNotes
            };

            console.log('[ROUTE] Payload ready, points:', routePayload.route_points.length, 'Color:', routePayload.route_color);

            const mappedStops = findNearestStopsForRoute(source, destination);
            const publicOptions = buildTransportOptions(selectedRoute.distanceKm, selectedRoute.timeMin);
            const compareData = buildComparison(selectedRoute, publicOptions);

            setNearestStops(mappedStops);
            setTransportOptions(publicOptions);
            setComparison(compareData);
            setSummary({
                bestOption: `${compareData.public.label} (${compareData.fastestOption === 'Private Transport' ? 'Private is fastest' : 'Fastest'})`,
                safestOption: `Safety Route (Score ${selectedRoute.safetyScore})`
            });
            setRouteResult(routePayload);
            console.log('[ROUTE] Route state updated');
            setIsCalculating(false);
        }, 800);
    };

    return (
        <div>
            <div className="page-header">
                <h1>Route Planner</h1>
                <p>Find the best route with real-time traffic updates</p>
            </div>

            <div className="route-planner">
                <div className="route-form">
                    <div className="form-group">
                        <label><i className="fas fa-map-marker-alt"></i> Source</label>
                        <select value={source} onChange={(e) => setSource(e.target.value)}>
                            <option value="">Select Source</option>
                            {locations.map(loc => (
                                <option key={loc} value={loc}>{loc}</option>
                            ))}
                        </select>
                    </div>
                    <div className="form-group">
                        <label><i className="fas fa-flag-checkered"></i> Destination</label>
                        <select value={destination} onChange={(e) => setDestination(e.target.value)}>
                            <option value="">Select Destination</option>
                            {locations.map(loc => (
                                <option key={loc} value={loc}>{loc}</option>
                            ))}
                        </select>
                    </div>
                    <div className="form-group">
                        <label><i className="fas fa-sliders-h"></i> Route Preference</label>
                        <select value={routePreference} onChange={(e) => setRoutePreference(e.target.value)}>
                            <option value="fastest">Fastest Route</option>
                            <option value="shortest">Shortest Distance</option>
                            <option value="women-safety">Women Safety Route</option>
                        </select>
                    </div>
                    <div className="form-group women-safety-toggle">
                        <label><i className="fas fa-shield-heart"></i> Women Safety Mode</label>
                        <button
                            className={`btn ${womenSafetyMode ? 'btn-success' : 'btn-primary'} women-safety-btn`}
                            onClick={() => setWomenSafetyMode(!womenSafetyMode)}
                        >
                            <i className={`fas ${womenSafetyMode ? 'fa-toggle-on' : 'fa-toggle-off'}`}></i>
                            {womenSafetyMode ? 'Enabled' : 'Disabled'}
                        </button>
                    </div>
                    <button className="btn btn-primary" onClick={calculateRoute}>
                        <i className={`fas ${isCalculating ? 'fa-spinner fa-spin' : 'fa-search'}`}></i>
                        {isCalculating ? 'Calculating...' : 'Calculate Route'}
                    </button>
                </div>

                {routeResult && (
                    <div className="route-result route-result-enhanced">
                        <h3><i className="fas fa-route"></i> Route Information</h3>
                        <div className="route-info">
                            <div className="route-info-item">
                                <div className="label">Distance</div>
                                <div className="value">{routeResult.distance}</div>
                            </div>
                            <div className="route-info-item">
                                <div className="label">Estimated Time</div>
                                <div className="value">{routeResult.estimated_time}</div>
                            </div>
                            <div className="route-info-item">
                                <div className="label">Traffic Level</div>
                                <div className="value" style={{
                                    color: routeResult.traffic_level === 'High' ? '#ff4444' : 
                                           routeResult.traffic_level === 'Medium' ? '#ffd700' : '#00ff88'
                                }}>
                                    {routeResult.traffic_level}
                                </div>
                            </div>
                            <div className="route-info-item">
                                <div className="label">Route Type</div>
                                <div className="value route-type-value">{routeResult.route_type}</div>
                            </div>
                            <div className="route-info-item">
                                <div className="label">Safety Score</div>
                                <div className="value safety-score-value">{routeResult.safety_score}/100</div>
                            </div>
                        </div>

                        <div className="route-map-card">
                            <div className="route-map-header">
                                <h4><i className="fas fa-map"></i> Interactive Route Map</h4>
                                <span className="route-color-indicator">
                                    <i className="fas fa-circle" style={{ color: routeResult.route_color }}></i> Active Route
                                </span>
                            </div>
                            <div ref={routeMapRef} className="route-map-canvas"></div>
                        </div>

                        {nearestStops.length > 0 && (
                            <div className="nearest-stop-list">
                                <h4><i className="fas fa-location-dot"></i> Nearest Bus Stops & Metro Stations</h4>
                                <div className="nearest-stop-grid">
                                    {nearestStops.map(stop => (
                                        <div key={stop.id} className="nearest-stop-card">
                                            <span className="stop-type">{stop.type}</span>
                                            <strong>{stop.name}</strong>
                                            <small>{stop.distanceFromPoint.toFixed(1)} km nearby</small>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="transport-options-section">
                            <h4><i className="fas fa-bus"></i> Available Public Transport</h4>
                            <div className="transport-options-grid">
                                {transportOptions.map(option => (
                                    <div key={option.type} className="transport-option-card">
                                        <div className="transport-option-header">
                                            <i className={`fas ${option.icon}`}></i>
                                            <span>{option.type}</span>
                                        </div>
                                        <p><strong>Fare:</strong> ₹{option.fare}</p>
                                        <p><strong>Estimated Time:</strong> {option.estimatedTime}</p>
                                        <p><strong>Distance:</strong> {option.distance}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {comparison && (
                            <div className="comparison-section">
                                <h4><i className="fas fa-chart-line"></i> Distance & Time Comparison</h4>
                                <div className="comparison-grid">
                                    <div className={`comparison-card ${comparison.fastestOption === 'Private Transport' ? 'fastest' : ''}`}>
                                        <h5>Private Transport</h5>
                                        <p><strong>Distance:</strong> {comparison.private.distance}</p>
                                        <p><strong>Estimated Time:</strong> {comparison.private.estimatedTime}</p>
                                        <p><strong>Fuel Cost:</strong> {comparison.private.fuelCost}</p>
                                    </div>
                                    <div className={`comparison-card ${comparison.fastestOption !== 'Private Transport' ? 'fastest' : ''}`}>
                                        <h5>Public Transport ({comparison.public.label})</h5>
                                        <p><strong>Distance:</strong> {comparison.public.distance}</p>
                                        <p><strong>Estimated Time:</strong> {comparison.public.estimatedTime}</p>
                                        <p><strong>Fare:</strong> {comparison.public.fare}</p>
                                    </div>
                                </div>
                                <div className="comparison-meta">
                                    <span><strong>Time Difference:</strong> {comparison.timeDifference}</span>
                                    <span><strong>Fastest Option:</strong> {comparison.fastestOption}</span>
                                </div>
                            </div>
                        )}

                        {summary && (
                            <div className="route-summary-card">
                                <p><strong>Best Option:</strong> {summary.bestOption}</p>
                                <p><strong>Safest Option:</strong> {summary.safestOption}</p>
                            </div>
                        )}

                        <div className="safety-note-list">
                            {routeResult.safety_notes.map(note => (
                                <span key={note} className="safety-note-item">{note}</span>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

// Emergency Page Component
function EmergencyPage() {
    const [emergencyMode, setEmergencyMode] = useState(false);
    const [emergencyVehicles, setEmergencyVehicles] = useState([]);
    const mapRef = useRef(null);
    const mapInstanceRef = useRef(null);

    useEffect(() => {
        fetch('data/emergencyData.json')
            .then(r => r.json())
            .then(data => setEmergencyVehicles(data));
    }, []);

    useEffect(() => {
        if (emergencyVehicles.length > 0 && !mapInstanceRef.current && emergencyMode) {
            const map = L.map(mapRef.current).setView([12.9716, 77.5946], 12);
            
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '© OpenStreetMap contributors'
            }).addTo(map);

            mapInstanceRef.current = map;

            emergencyVehicles.forEach(vehicle => {
                if (vehicle.status === 'active') {
                    const color = vehicle.priority === 'critical' ? '#ff0000' : 
                                 vehicle.priority === 'high' ? '#ff6600' : '#ffaa00';
                    
                    // Draw route
                    const polyline = L.polyline(vehicle.route.map(p => [p.lat, p.lng]), {
                        color: color,
                        weight: 5,
                        opacity: 0.7
                    }).addTo(map);

                    // Add vehicle marker
                    const marker = L.marker([vehicle.route[0].lat, vehicle.route[0].lng], {
                        icon: L.divIcon({
                            className: 'custom-icon',
                            html: `<div style="background: ${color}; color: white; padding: 5px 10px; border-radius: 5px; font-weight: bold;">
                                ${vehicle.vehicle_type}
                            </div>`
                        })
                    }).addTo(map);

                    marker.bindPopup(`
                        <div style="color: #0a0e27;">
                            <h3>${vehicle.vehicle_type}</h3>
                            <p><strong>ID:</strong> ${vehicle.id}</p>
                            <p><strong>Destination:</strong> ${vehicle.destination}</p>
                            <p><strong>ETA:</strong> ${vehicle.estimated_time}</p>
                            <p><strong>Priority:</strong> ${vehicle.priority}</p>
                        </div>
                    `);
                }
            });
        }

        return () => {
            if (mapInstanceRef.current) {
                mapInstanceRef.current.remove();
                mapInstanceRef.current = null;
            }
        };
    }, [emergencyVehicles, emergencyMode]);

    return (
        <div>
            <div className="page-header">
                <h1>Emergency Mode</h1>
                <p>Priority routing for emergency vehicles</p>
            </div>

            <div className="emergency-panel">
                <div className="emergency-toggle">
                    <div>
                        <h3><i className="fas fa-ambulance"></i> Emergency Route Activation</h3>
                        <p style={{color: 'var(--text-secondary)', marginTop: '0.5rem'}}>
                            Enable priority routing for emergency vehicles
                        </p>
                    </div>
                    <div 
                        className={`toggle-switch ${emergencyMode ? 'active' : ''}`}
                        onClick={() => setEmergencyMode(!emergencyMode)}
                    ></div>
                </div>

                {emergencyMode && (
                    <>
                        <div className="emergency-alert">
                            <i className="fas fa-exclamation-triangle"></i>
                            <div>
                                <strong>Traffic Clearance in Progress</strong>
                                <p style={{marginTop: '0.3rem', fontSize: '0.9rem'}}>
                                    Emergency vehicles are being prioritized. Please follow traffic signals.
                                </p>
                            </div>
                        </div>

                        <div className="map-container" style={{marginTop: '1.5rem'}}>
                            <div id="map" ref={mapRef} style={{height: '500px'}}></div>
                        </div>

                        <div style={{marginTop: '1.5rem'}}>
                            <h3 style={{marginBottom: '1rem', color: 'var(--accent-color)'}}>
                                Active Emergency Vehicles
                            </h3>
                            <div className="transport-list">
                                {emergencyVehicles.filter(v => v.status === 'active').map(vehicle => (
                                    <div key={vehicle.id} className="transport-item">
                                        <div className="transport-icon" style={{
                                            color: vehicle.priority === 'critical' ? '#ff0000' : '#ff6600'
                                        }}>
                                            <i className={`fas ${
                                                vehicle.vehicle_type === 'Ambulance' ? 'fa-ambulance' :
                                                vehicle.vehicle_type === 'Fire Truck' ? 'fa-fire-extinguisher' :
                                                'fa-shield-alt'
                                            }`}></i>
                                        </div>
                                        <div className="transport-details">
                                            <h3>{vehicle.vehicle_type} - {vehicle.id}</h3>
                                            <p><i className="fas fa-map-marker-alt"></i> From: {vehicle.current_location}</p>
                                            <p><i className="fas fa-flag-checkered"></i> To: {vehicle.destination}</p>
                                            <p><i className="fas fa-clock"></i> ETA: {vehicle.estimated_time}</p>
                                        </div>
                                        <div className="transport-status">
                                            <span className={`status-badge ${vehicle.priority === 'critical' ? 'status-full' : 'status-limited'}`}>
                                                {vehicle.priority.toUpperCase()}
                                            </span>
                                            <div style={{marginTop: '0.5rem', fontSize: '0.85rem'}}>
                                                <strong>Status:</strong> {vehicle.status}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </>
                )}

                {!emergencyMode && (
                    <div style={{textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)'}}>
                        <i className="fas fa-toggle-off" style={{fontSize: '4rem', marginBottom: '1rem'}}></i>
                        <h3>Emergency Mode is Disabled</h3>
                        <p>Activate emergency mode to view and track emergency vehicles</p>
                    </div>
                )}
            </div>
        </div>
    );
}

// Analytics Page Component
function AnalyticsPage() {
    const [analyticsData, setAnalyticsData] = useState(null);
    const barChartRef = useRef(null);
    const lineChartRef = useRef(null);
    const pieChartRef = useRef(null);
    const chartsInitialized = useRef(false);

    useEffect(() => {
        fetch('data/analyticsData.json')
            .then(r => r.json())
            .then(data => setAnalyticsData(data));
    }, []);

    useEffect(() => {
        if (analyticsData && !chartsInitialized.current) {
            chartsInitialized.current = true;

            // Bar Chart - Traffic by Area
            const barCtx = barChartRef.current.getContext('2d');
            new Chart(barCtx, {
                type: 'bar',
                data: {
                    labels: analyticsData.trafficByArea.labels,
                    datasets: [{
                        label: 'Vehicle Count',
                        data: analyticsData.trafficByArea.data,
                        backgroundColor: 'rgba(0, 212, 255, 0.6)',
                        borderColor: 'rgba(0, 212, 255, 1)',
                        borderWidth: 2
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { labels: { color: '#ffffff' } }
                    },
                    scales: {
                        y: { 
                            ticks: { color: '#8b92b8' },
                            grid: { color: 'rgba(139, 146, 184, 0.1)' }
                        },
                        x: { 
                            ticks: { color: '#8b92b8' },
                            grid: { color: 'rgba(139, 146, 184, 0.1)' }
                        }
                    }
                }
            });

            // Line Chart - Peak Hour Congestion
            const lineCtx = lineChartRef.current.getContext('2d');
            new Chart(lineCtx, {
                type: 'line',
                data: {
                    labels: analyticsData.peakHourCongestion.labels,
                    datasets: [{
                        label: 'Congestion Level (%)',
                        data: analyticsData.peakHourCongestion.data,
                        backgroundColor: 'rgba(255, 215, 0, 0.2)',
                        borderColor: 'rgba(255, 215, 0, 1)',
                        borderWidth: 3,
                        fill: true,
                        tension: 0.4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { labels: { color: '#ffffff' } }
                    },
                    scales: {
                        y: { 
                            ticks: { color: '#8b92b8' },
                            grid: { color: 'rgba(139, 146, 184, 0.1)' }
                        },
                        x: { 
                            ticks: { color: '#8b92b8' },
                            grid: { color: 'rgba(139, 146, 184, 0.1)' }
                        }
                    }
                }
            });

            // Pie Chart - Vehicle Density
            const pieCtx = pieChartRef.current.getContext('2d');
            new Chart(pieCtx, {
                type: 'doughnut',
                data: {
                    labels: analyticsData.vehicleDensity.labels,
                    datasets: [{
                        data: analyticsData.vehicleDensity.data,
                        backgroundColor: [
                            'rgba(0, 212, 255, 0.8)',
                            'rgba(0, 255, 136, 0.8)',
                            'rgba(255, 215, 0, 0.8)',
                            'rgba(255, 68, 68, 0.8)',
                            'rgba(147, 51, 234, 0.8)'
                        ],
                        borderWidth: 2,
                        borderColor: '#1a1f3a'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { 
                            labels: { color: '#ffffff' },
                            position: 'bottom'
                        }
                    }
                }
            });
        }
    }, [analyticsData]);

    if (!analyticsData) {
        return (
            <div className="loading">
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <div>
            <div className="page-header">
                <h1>Traffic Analytics</h1>
                <p>Comprehensive traffic data analysis and insights</p>
            </div>

            <div className="analytics-container">
                <div className="chart-card">
                    <h3><i className="fas fa-chart-bar"></i> Traffic by Area</h3>
                    <div className="chart-container">
                        <canvas ref={barChartRef}></canvas>
                    </div>
                </div>

                <div className="chart-card">
                    <h3><i className="fas fa-chart-line"></i> Peak Hour Congestion</h3>
                    <div className="chart-container">
                        <canvas ref={lineChartRef}></canvas>
                    </div>
                </div>

                <div className="chart-card">
                    <h3><i className="fas fa-chart-pie"></i> Vehicle Density Distribution</h3>
                    <div className="chart-container">
                        <canvas ref={pieChartRef}></canvas>
                    </div>
                </div>
            </div>
        </div>
    );
}

// Feedback Modal Component
function FeedbackModal({ isOpen, onClose }) {
    const [feedbackData, setFeedbackData] = useState({
        name: '',
        email: '',
        type: 'feature',
        rating: 5,
        message: ''
    });
    const [submitMessage, setSubmitMessage] = useState('');
    const [showStars, setShowStars] = useState(5);

    if (!isOpen) return null;

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFeedbackData(prev => ({
            ...prev,
            [name]: name === 'rating' ? parseInt(value) : value
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        const session = getCurrentSession();
        const completefeedback = {
            id: Date.now(),
            ...feedbackData,
            timestamp: new Date().toISOString(),
            userRole: session ? session.role : 'guest',
            userEmail: session ? session.email : 'Guest'
        };

        let allFeedback = JSON.parse(localStorage.getItem('allFeedback') || '[]');
        allFeedback.push(completefeedback);
        localStorage.setItem('allFeedback', JSON.stringify(allFeedback));

        console.log('📝 Feedback submitted:', completefeedback);

        setSubmitMessage('Thank you for your feedback!');
        setTimeout(() => {
            onClose();
            setSubmitMessage('');
            setFeedbackData({ name: '', email: '', type: 'feature', rating: 5, message: '' });
        }, 2000);

        // Send to server
        fetch('/api/feedback', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(completefeedback)
        }).catch(() => console.log('Server endpoint not available'));
    };

    return (
        <div className="feedback-modal-overlay" onClick={onClose}>
            <div className="feedback-modal-box" onClick={(e) => e.stopPropagation()}>
                <div className="feedback-modal-header">
                    <h3><i className="fas fa-comments"></i> Share Your Feedback</h3>
                    <button className="feedback-close-btn" onClick={onClose}>
                        <i className="fas fa-times"></i>
                    </button>
                </div>

                {submitMessage ? (
                    <div className="feedback-success">
                        <i className="fas fa-check-circle"></i>
                        <p>{submitMessage}</p>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="feedback-form-app">
                        <div className="feedback-field">
                            <label>Your Name (Optional)</label>
                            <input 
                                type="text" 
                                name="name" 
                                placeholder="Enter your name"
                                value={feedbackData.name}
                                onChange={handleInputChange}
                            />
                        </div>

                        <div className="feedback-field">
                            <label>Email (Optional)</label>
                            <input 
                                type="email" 
                                name="email" 
                                placeholder="your@email.com"
                                value={feedbackData.email}
                                onChange={handleInputChange}
                            />
                        </div>

                        <div className="feedback-field">
                            <label>Feedback Type</label>
                            <select name="type" value={feedbackData.type} onChange={handleInputChange}>
                                <option value="bug">🐛 Bug Report</option>
                                <option value="feature">✨ Feature Request</option>
                                <option value="improvement">📈 Improvement</option>
                                <option value="praise">👍 Praise</option>
                                <option value="other">💬 Other</option>
                            </select>
                        </div>

                        <div className="feedback-field">
                            <label>Rating</label>
                            <div className="feedback-stars">
                                {[1,2,3,4,5].map(star => (
                                    <i 
                                        key={star}
                                        className={`fas fa-star ${star <= feedbackData.rating ? 'active' : ''}`}
                                        onClick={() => setFeedbackData(prev => ({...prev, rating: star}))}
                                        onMouseEnter={() => setShowStars(star)}
                                        onMouseLeave={() => setShowStars(feedbackData.rating)}
                                        style={{
                                            color: star <= showStars ? '#ffd700' : 'rgba(255,215,0,0.3)',
                                            cursor: 'pointer',
                                            fontSize: '1.8rem',
                                            transition: 'all 0.2s'
                                        }}
                                    ></i>
                                ))}
                            </div>
                        </div>

                        <div className="feedback-field">
                            <label>Your Message</label>
                            <textarea 
                                name="message" 
                                placeholder="Tell us what you think..."
                                rows="5"
                                required
                                value={feedbackData.message}
                                onChange={handleInputChange}
                            ></textarea>
                        </div>

                        <div className="feedback-actions">
                            <button type="button" className="feedback-cancel-btn" onClick={onClose}>
                                Cancel
                            </button>
                            <button type="submit" className="feedback-submit-btn">
                                Submit Feedback
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}

// Feedback Summary Widget Component
function FeedbackSummary() {
    const [feedbackStats, setFeedbackStats] = useState({
        totalCount: 0,
        avgRating: 0,
        byType: {}
    });

    useEffect(() => {
        const allFeedback = JSON.parse(localStorage.getItem('allFeedback') || '[]');
        if (allFeedback.length > 0) {
            const avgRating = (allFeedback.reduce((sum, f) => sum + f.rating, 0) / allFeedback.length).toFixed(1);
            const byType = {};
            allFeedback.forEach(f => {
                byType[f.type] = (byType[f.type] || 0) + 1;
            });

            setFeedbackStats({
                totalCount: allFeedback.length,
                avgRating: parseFloat(avgRating),
                byType
            });
        }
    }, []);

    if (feedbackStats.totalCount === 0) return null;

    return (
        <div className="feedback-summary-widget">
            <h4><i className="fas fa-comments"></i> User Feedback Summary</h4>
            <div className="feedback-stat">
                <span>Total Feedback:</span>
                <strong>{feedbackStats.totalCount}</strong>
            </div>
            <div className="feedback-stat">
                <span>Average Rating:</span>
                <strong>{feedbackStats.avgRating}⭐</strong>
            </div>
            {Object.keys(feedbackStats.byType).length > 0 && (
                <div className="feedback-breakdown">
                    <p style={{marginBottom: '8px', fontSize: '0.85rem'}}>By Type:</p>
                    {Object.entries(feedbackStats.byType).map(([type, count]) => (
                        <div key={type} className="feedback-type-item">
                            <span>{type}</span>
                            <span className="feedback-count">{count}</span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

// Smart Parking Page Component
function SmartParkingPage() {
    const [parkingData, setParkingData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedArea, setSelectedArea] = useState('All Areas');

    useEffect(() => {
        fetchParkingData();
    }, []);

    const fetchParkingData = async () => {
        try {
            const response = await fetch('/api/parking-slots');
            const data = await response.json();
            setParkingData(data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching parking data:', error);
            setLoading(false);
        }
    };

    // Get unique areas from parking data
    const getUniqueAreas = () => {
        const areas = parkingData.map(location => location.area);
        return ['All Areas', ...new Set(areas)].sort((a, b) => {
            if (a === 'All Areas') return -1;
            if (b === 'All Areas') return 1;
            return a.localeCompare(b);
        });
    };

    // Filter parking data by selected area
    const filteredParkingData = selectedArea === 'All Areas' 
        ? parkingData 
        : parkingData.filter(location => location.area === selectedArea);

    const getTotalStats = () => {
        let totalSlots = 0, availableSlots = 0;
        filteredParkingData.forEach(location => {
            totalSlots += location.totalSlots;
            availableSlots += location.availableSlots;
        });
        return { totalSlots, availableSlots };
    };

    const stats = getTotalStats();
    const occupancyRate = stats.totalSlots > 0 ? ((stats.totalSlots - stats.availableSlots) / stats.totalSlots * 100).toFixed(1) : 0;

    if (loading) {
        return (
            <div className="page-container">
                <div className="loading-spinner">
                    <i className="fas fa-spinner fa-spin"></i> Loading parking data...
                </div>
            </div>
        );
    }

    return (
        <div className="page-container">
            <div className="page-header">
                <h1><i className="fas fa-parking"></i> Smart Parking</h1>
                <p>Real-time parking availability across Bangalore</p>
            </div>

            {/* Area Selector */}
            <div className="area-selector-container">
                <label htmlFor="area-select">
                    <i className="fas fa-map-marked-alt"></i> Select Area:
                </label>
                <select 
                    id="area-select"
                    className="area-selector"
                    value={selectedArea}
                    onChange={(e) => setSelectedArea(e.target.value)}
                >
                    {getUniqueAreas().map(area => (
                        <option key={area} value={area}>{area}</option>
                    ))}
                </select>
            </div>

            {/* Overall Statistics */}
            <div className="parking-overview">
                <div className="overview-card">
                    <div className="overview-icon">
                        <i className="fas fa-th"></i>
                    </div>
                    <div className="overview-info">
                        <div className="overview-label">Total Parking Slots</div>
                        <div className="overview-value">{stats.totalSlots}</div>
                    </div>
                </div>
                <div className="overview-card">
                    <div className="overview-icon" style={{ background: '#28a745' }}>
                        <i className="fas fa-check-circle"></i>
                    </div>
                    <div className="overview-info">
                        <div className="overview-label">Available Now</div>
                        <div className="overview-value">{stats.availableSlots}</div>
                    </div>
                </div>
                <div className="overview-card">
                    <div className="overview-icon" style={{ background: '#dc3545' }}>
                        <i className="fas fa-car"></i>
                    </div>
                    <div className="overview-info">
                        <div className="overview-label">Occupancy Rate</div>
                        <div className="overview-value">{occupancyRate}%</div>
                    </div>
                </div>
            </div>

            {/* Parking Locations List */}
            <div className="parking-list">
                <h2 className="section-title">
                    {selectedArea === 'All Areas' ? 'All Parking Locations' : `Parking in ${selectedArea}`}
                    <span className="location-count">({filteredParkingData.length} {filteredParkingData.length === 1 ? 'location' : 'locations'})</span>
                </h2>
                {filteredParkingData.map(location => {
                    const availabilityPercent = (location.availableSlots / location.totalSlots * 100).toFixed(0);
                    const statusColor = availabilityPercent > 50 ? '#28a745' : availabilityPercent > 20 ? '#ffc107' : '#dc3545';
                    
                    return (
                        <div key={location.id} className="parking-item">
                            <div className="parking-item-header">
                                <div className="parking-item-title">
                                    <i className="fas fa-map-marker-alt" style={{ color: 'var(--accent-color)' }}></i>
                                    <h3>{location.name}</h3>
                                </div>
                                <div className="parking-availability" style={{ color: statusColor }}>
                                    <span className="availability-number">{location.availableSlots}/{location.totalSlots}</span>
                                    <span className="availability-label">slots available</span>
                                </div>
                            </div>
                            <div className="parking-item-details">
                                <div className="detail-item">
                                    <i className="fas fa-map-pin"></i>
                                    <span>{location.address}</span>
                                </div>
                                <div className="detail-item">
                                    <i className="fas fa-rupee-sign"></i>
                                    <span>₹{location.pricePerHour}/hour</span>
                                </div>
                            </div>
                            <div className="parking-progress-bar">
                                <div 
                                    className="parking-progress-fill" 
                                    style={{ 
                                        width: `${100 - availabilityPercent}%`,
                                        background: statusColor
                                    }}
                                ></div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {filteredParkingData.length === 0 && (
                <div className="no-data-message">
                    <i className="fas fa-info-circle"></i>
                    <p>No parking locations found in {selectedArea}.</p>
                </div>
            )}
        </div>
    );
}

// Profile Page Component
function ProfilePage({ refreshUserProfile }) {
    const session = getCurrentSession();
    const [profileData, setProfileData] = useState(null);
    const [editMode, setEditMode] = useState(false);
    const [formData, setFormData] = useState({});
    const [profilePhoto, setProfilePhoto] = useState(null);
    const [profilePhotoPreview, setProfilePhotoPreview] = useState(null);
    const [selectedVehicle, setSelectedVehicle] = useState(null);
    const [showDocumentModal, setShowDocumentModal] = useState(false);
    const [documentType, setDocumentType] = useState('');
    const [newVehicle, setNewVehicle] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');

    useEffect(() => {
        if (session?.id) {
            console.log('[PROFILE] Loading user profile for ID:', session.id);
            fetch(`/api/user-profile/${session.id}`)
                .then(r => r.json())
                .then(data => {
                    console.log('[PROFILE] Profile data loaded:', data);
                    setProfileData(data);
                    setFormData({
                        name: data.name || '',
                        numberOfVehicles: data.numberOfVehicles || 0
                    });
                    if (data.profilePhoto) {
                        setProfilePhotoPreview(data.profilePhoto);
                    }
                })
                .catch(err => console.error('[PROFILE] Error loading profile:', err));
        }
    }, [session?.id]);

    const handleProfilePhotoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setProfilePhoto(reader.result);
                setProfilePhotoPreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSaveProfile = async () => {
        try {
            const updateData = {
                name: formData.name,
                numberOfVehicles: parseInt(formData.numberOfVehicles),
                profilePhoto: profilePhoto || profileData.profilePhoto || ''
            };

            const response = await fetch(`/api/user-profile/${session.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updateData)
            });

            if (response.ok) {
                const updated = await response.json();
                setProfileData(updated);
                setEditMode(false);
                setProfilePhoto(null);
                setSuccessMessage('Profile updated successfully!');
                setTimeout(() => setSuccessMessage(''), 3000);
                
                // Refresh user profile in App component to update navbar
                if (refreshUserProfile) {
                    refreshUserProfile();
                }
            }
        } catch (error) {
            console.error('[PROFILE] Error saving profile:', error);
        }
    };

    const handleAddVehicle = async () => {
        if (!formData.vehicleId || !formData.vehicleType) {
            alert('Please fill in all vehicle fields');
            return;
        }

        try {
            const response = await fetch(`/api/user-profile/${session.id}/vehicles`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    vehicleId: formData.vehicleId,
                    vehicleType: formData.vehicleType,
                    make: formData.make || '',
                    model: formData.model || '',
                    registrationNumber: formData.registrationNumber || formData.vehicleId
                })
            });

            if (response.ok) {
                const updated = await response.json();
                setProfileData(updated);
                setNewVehicle(false);
                setFormData({...formData, vehicleId: '', vehicleType: '', make: '', model: '', registrationNumber: ''});
                setSuccessMessage('Vehicle added successfully!');
                setTimeout(() => setSuccessMessage(''), 3000);
            }
        } catch (error) {
            console.error('[PROFILE] Error adding vehicle:', error);
        }
    };

    const handleDeleteVehicle = async (vehicleId) => {
        if (confirm('Are you sure you want to delete this vehicle?')) {
            try {
                const response = await fetch(`/api/user-profile/${session.id}/vehicles/${vehicleId}`, {
                    method: 'DELETE'
                });

                if (response.ok) {
                    const updated = await response.json();
                    setProfileData(updated);
                    setSelectedVehicle(null);
                    setSuccessMessage('Vehicle deleted successfully!');
                    setTimeout(() => setSuccessMessage(''), 3000);
                }
            } catch (error) {
                console.error('[PROFILE] Error deleting vehicle:', error);
            }
        }
    };

    const handleUploadDocument = async (e) => {
        const file = e.target.files[0];
        if (!file || !selectedVehicle || !documentType) {
            alert('Please select vehicle and document type');
            return;
        }

        const reader = new FileReader();
        reader.onloadend = async () => {
            try {
                const response = await fetch(`/api/user-profile/${session.id}/vehicles/${selectedVehicle}/documents`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        documentType: documentType,
                        fileName: file.name,
                        fileData: reader.result,
                        uploadDate: new Date().toISOString().split('T')[0]
                    })
                });

                if (response.ok) {
                    const updated = await response.json();
                    setProfileData(updated);
                    setShowDocumentModal(false);
                    setDocumentType('');
                    setSuccessMessage('Document uploaded successfully!');
                    setTimeout(() => setSuccessMessage(''), 3000);
                }
            } catch (error) {
                console.error('[PROFILE] Error uploading document:', error);
            }
        };
        reader.readAsDataURL(file);
    };

    if (!profileData) {
        return (
            <div className="loading">
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <div>
            <div className="page-header">
                <h1><i className="fas fa-user-circle"></i> My Profile</h1>
                <p>Manage your profile, vehicles, and documents</p>
            </div>

            {successMessage && (
                <div className="success-alert" style={{
                    backgroundColor: '#d4edda',
                    borderColor: '#c3e6cb',
                    color: '#155724',
                    padding: '1rem',
                    borderRadius: '0.5rem',
                    marginBottom: '1rem',
                    border: '1px solid'
                }}>
                    <i className="fas fa-check-circle"></i> {successMessage}
                </div>
            )}

            <div className="profile-container" style={{display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem', marginBottom: '2rem'}}>
                {/* Profile Information */}
                <div className="profile-card" style={{
                    backgroundColor: 'var(--surface-color)',
                    padding: '1.5rem',
                    borderRadius: '0.5rem',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                }}>
                    <div style={{textAlign: 'center', marginBottom: '1.5rem'}}>
                        {profilePhotoPreview ? (
                            <img src={profilePhotoPreview} alt="Profile" style={{
                                width: '150px',
                                height: '150px',
                                borderRadius: '50%',
                                objectFit: 'cover',
                                border: '3px solid var(--accent-color)',
                                marginBottom: '1rem'
                            }} />
                        ) : (
                            <div style={{
                                width: '150px',
                                height: '150px',
                                borderRadius: '50%',
                                backgroundColor: 'var(--hover-color)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                marginBottom: '1rem',
                                marginLeft: 'auto',
                                marginRight: 'auto',
                                fontSize: '3rem',
                                color: 'var(--accent-color)'
                            }}>
                                <i className="fas fa-user"></i>
                            </div>
                        )}
                        {editMode ? (
                            <div>
                                <input
                                    type="file"
                                    id="profilePhotoInput"
                                    accept="image/*"
                                    onChange={handleProfilePhotoChange}
                                    style={{display: 'none'}}
                                />
                                <button
                                    onClick={() => document.getElementById('profilePhotoInput').click()}
                                    className="btn-primary"
                                    style={{fontSize: '0.9rem', padding: '0.5rem 1rem'}}
                                >
                                    <i className="fas fa-camera"></i> Upload Photo
                                </button>
                            </div>
                        ) : null}
                    </div>

                    {!editMode ? (
                        <div className="profile-info">
                            <div style={{marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid var(--hover-color)'}}>
                                <p style={{fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.3rem'}}>Name</p>
                                <h3 style={{margin: 0}}>{profileData.name}</h3>
                            </div>
                            <div style={{marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid var(--hover-color)'}}>
                                <p style={{fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.3rem'}}>Email</p>
                                <p style={{margin: 0}}>{session.email}</p>
                            </div>
                            <div>
                                <p style={{fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.3rem'}}>Total Vehicles</p>
                                <p style={{margin: 0, fontSize: '1.5rem', color: 'var(--accent-color)', fontWeight: 'bold'}}>{profileData.vehicles?.length || 0}</p>
                            </div>
                            <button
                                onClick={() => setEditMode(true)}
                                className="btn-primary"
                                style={{width: '100%', marginTop: '1rem'}}
                            >
                                <i className="fas fa-edit"></i> Edit Profile
                            </button>
                        </div>
                    ) : (
                        <div className="profile-edit">
                            <div style={{marginBottom: '1rem'}}>
                                <label style={{fontSize: '0.9rem', fontWeight: 'bold', marginBottom: '0.5rem', display: 'block'}}>Name</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                                    style={{
                                        width: '100%',
                                        padding: '0.75rem',
                                        borderRadius: '0.5rem',
                                        border: '1px solid var(--hover-color)',
                                        backgroundColor: 'var(--bg-color)',
                                        color: 'var(--text-color)',
                                        fontSize: '1rem',
                                        boxSizing: 'border-box'
                                    }}
                                />
                            </div>
                            <div style={{marginBottom: '1rem'}}>
                                <label style={{fontSize: '0.9rem', fontWeight: 'bold', marginBottom: '0.5rem', display: 'block'}}>Number of Vehicles</label>
                                <input
                                    type="number"
                                    value={formData.numberOfVehicles}
                                    onChange={(e) => setFormData({...formData, numberOfVehicles: e.target.value})}
                                    style={{
                                        width: '100%',
                                        padding: '0.75rem',
                                        borderRadius: '0.5rem',
                                        border: '1px solid var(--hover-color)',
                                        backgroundColor: 'var(--bg-color)',
                                        color: 'var(--text-color)',
                                        fontSize: '1rem',
                                        boxSizing: 'border-box'
                                    }}
                                    min="0"
                                />
                            </div>
                            <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem'}}>
                                <button
                                    onClick={handleSaveProfile}
                                    className="btn-primary"
                                    style={{width: '100%'}}
                                >
                                    <i className="fas fa-save"></i> Save
                                </button>
                                <button
                                    onClick={() => {
                                        setEditMode(false);
                                        setProfilePhoto(null);
                                    }}
                                    style={{
                                        width: '100%',
                                        padding: '0.75rem',
                                        borderRadius: '0.5rem',
                                        border: '1px solid var(--hover-color)',
                                        backgroundColor: 'transparent',
                                        color: 'var(--accent-color)',
                                        cursor: 'pointer',
                                        fontSize: '0.95rem',
                                        fontWeight: 'bold'
                                    }}
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Vehicles Section */}
                <div>
                    <div className="vehicles-section" style={{
                        backgroundColor: 'var(--surface-color)',
                        padding: '1.5rem',
                        borderRadius: '0.5rem',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                    }}>
                        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem'}}>
                            <h3><i className="fas fa-car"></i> My Vehicles ({profileData.vehicles?.length || 0})</h3>
                            {!newVehicle && (
                                <button
                                    onClick={() => setNewVehicle(true)}
                                    className="btn-primary"
                                    style={{fontSize: '0.85rem', padding: '0.5rem 1rem'}}
                                >
                                    <i className="fas fa-plus"></i> Add Vehicle
                                </button>
                            )}
                        </div>

                        {newVehicle && (
                            <div className="add-vehicle-form" style={{
                                backgroundColor: 'var(--bg-color)',
                                padding: '1rem',
                                borderRadius: '0.5rem',
                                marginBottom: '1rem',
                                border: '1px solid var(--accent-color)'
                            }}>
                                <h4 style={{marginTop: 0}}>Add New Vehicle</h4>
                                <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem'}}>
                                    <div>
                                        <label style={{fontSize: '0.85rem', fontWeight: 'bold', display: 'block', marginBottom: '0.3rem'}}>Vehicle ID / Registration</label>
                                        <input
                                            type="text"
                                            placeholder="KA-01-AB-1234"
                                            value={formData.vehicleId || ''}
                                            onChange={(e) => setFormData({...formData, vehicleId: e.target.value})}
                                            style={{
                                                width: '100%',
                                                padding: '0.5rem',
                                                borderRadius: '0.3rem',
                                                border: '1px solid var(--hover-color)',
                                                backgroundColor: 'var(--surface-color)',
                                                color: 'var(--text-color)',
                                                fontSize: '0.9rem',
                                                boxSizing: 'border-box'
                                            }}
                                        />
                                    </div>
                                    <div>
                                        <label style={{fontSize: '0.85rem', fontWeight: 'bold', display: 'block', marginBottom: '0.3rem'}}>Vehicle Type</label>
                                        <select
                                            value={formData.vehicleType || ''}
                                            onChange={(e) => setFormData({...formData, vehicleType: e.target.value})}
                                            style={{
                                                width: '100%',
                                                padding: '0.5rem',
                                                borderRadius: '0.3rem',
                                                border: '1px solid var(--hover-color)',
                                                backgroundColor: 'var(--surface-color)',
                                                color: 'var(--text-color)',
                                                fontSize: '0.9rem',
                                                boxSizing: 'border-box'
                                            }}
                                        >
                                            <option value="">Select Type</option>
                                            <option value="Car">Car</option>
                                            <option value="Bike">Bike</option>
                                            <option value="Auto">Auto</option>
                                            <option value="Bus">Bus</option>
                                            <option value="Truck">Truck</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label style={{fontSize: '0.85rem', fontWeight: 'bold', display: 'block', marginBottom: '0.3rem'}}>Make</label>
                                        <input
                                            type="text"
                                            placeholder="Honda, Maruti, Hyundai"
                                            value={formData.make || ''}
                                            onChange={(e) => setFormData({...formData, make: e.target.value})}
                                            style={{
                                                width: '100%',
                                                padding: '0.5rem',
                                                borderRadius: '0.3rem',
                                                border: '1px solid var(--hover-color)',
                                                backgroundColor: 'var(--surface-color)',
                                                color: 'var(--text-color)',
                                                fontSize: '0.9rem',
                                                boxSizing: 'border-box'
                                            }}
                                        />
                                    </div>
                                    <div>
                                        <label style={{fontSize: '0.85rem', fontWeight: 'bold', display: 'block', marginBottom: '0.3rem'}}>Model</label>
                                        <input
                                            type="text"
                                            placeholder="Swift, City, Premier"
                                            value={formData.model || ''}
                                            onChange={(e) => setFormData({...formData, model: e.target.value})}
                                            style={{
                                                width: '100%',
                                                padding: '0.5rem',
                                                borderRadius: '0.3rem',
                                                border: '1px solid var(--hover-color)',
                                                backgroundColor: 'var(--surface-color)',
                                                color: 'var(--text-color)',
                                                fontSize: '0.9rem',
                                                boxSizing: 'border-box'
                                            }}
                                        />
                                    </div>
                                </div>
                                <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem'}}>
                                    <button
                                        onClick={handleAddVehicle}
                                        className="btn-primary"
                                        style={{width: '100%'}}
                                    >
                                        <i className="fas fa-check"></i> Add
                                    </button>
                                    <button
                                        onClick={() => {
                                            setNewVehicle(false);
                                            setFormData({...formData, vehicleId: '', vehicleType: '', make: '', model: ''});
                                        }}
                                        style={{
                                            width: '100%',
                                            padding: '0.5rem',
                                            borderRadius: '0.3rem',
                                            backgroundColor: 'transparent',
                                            color: 'var(--accent-color)',
                                            border: '1px solid var(--accent-color)',
                                            cursor: 'pointer',
                                            fontWeight: 'bold'
                                        }}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        )}

                        {profileData.vehicles && profileData.vehicles.length > 0 ? (
                            <div style={{display: 'grid', gap: '1rem'}}>
                                {profileData.vehicles.map(vehicle => (
                                    <div
                                        key={vehicle.vehicleId}
                                        className="vehicle-card"
                                        onClick={() => setSelectedVehicle(vehicle.vehicleId)}
                                        style={{
                                            backgroundColor: selectedVehicle === vehicle.vehicleId ? 'var(--accent-color)' : 'var(--bg-color)',
                                            color: selectedVehicle === vehicle.vehicleId ? 'white' : 'var(--text-color)',
                                            padding: '1rem',
                                            borderRadius: '0.5rem',
                                            border: `2px solid ${selectedVehicle === vehicle.vehicleId ? 'var(--accent-color)' : 'var(--hover-color)'}`,
                                            cursor: 'pointer',
                                            transition: '0.3s ease'
                                        }}
                                    >
                                        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'start'}}>
                                            <div>
                                                <h4 style={{margin: '0 0 0.5rem 0'}}>{vehicle.make} {vehicle.model}</h4>
                                                <p style={{margin: '0.3rem 0', fontSize: '0.9rem'}}>ID: <strong>{vehicle.vehicleId}</strong></p>
                                                <p style={{margin: '0.3rem 0', fontSize: '0.9rem'}}>Type: {vehicle.vehicleType}</p>
                                                <p style={{margin: '0.3rem 0', fontSize: '0.9rem'}}>Reg: {vehicle.registrationNumber}</p>
                                            </div>
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleDeleteVehicle(vehicle.vehicleId);
                                                }}
                                                style={{
                                                    backgroundColor: selectedVehicle === vehicle.vehicleId ? 'rgba(255,255,255,0.2)' : 'transparent',
                                                    color: selectedVehicle === vehicle.vehicleId ? 'white' : '#ff6600',
                                                    border: 'none',
                                                    cursor: 'pointer',
                                                    fontSize: '1.2rem',
                                                    padding: '0.5rem'
                                                }}
                                                title="Delete vehicle"
                                            >
                                                <i className="fas fa-trash"></i>
                                            </button>
                                        </div>

                                        {selectedVehicle === vehicle.vehicleId && (
                                            <div style={{marginTop: '1rem', paddingTop: '1rem', borderTop: `1px solid ${selectedVehicle === vehicle.vehicleId ? 'rgba(255,255,255,0.2)' : 'var(--hover-color)'}`}}>
                                                <h5 style={{margin: '0 0 0.5rem 0'}}>Documents</h5>
                                                <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '0.5rem'}}>
                                                    {['drivingLicense', 'registrationDocument', 'insuranceDocument'].map(docType => {
                                                        const doc = vehicle.documents?.[docType];
                                                        const docLabel = docType === 'drivingLicense' ? 'Driving License' : docType === 'registrationDocument' ? 'Registration' : 'Insurance';
                                                        return (
                                                            <div key={docType} style={{
                                                                backgroundColor: selectedVehicle === vehicle.vehicleId ? 'rgba(255,255,255,0.1)' : 'var(--hover-color)',
                                                                padding: '0.5rem',
                                                                borderRadius: '0.3rem',
                                                                fontSize: '0.85rem',
                                                                textAlign: 'center'
                                                            }}>
                                                                <p style={{margin: '0 0 0.3rem 0', fontWeight: 'bold'}}>{docLabel}</p>
                                                                {doc ? (
                                                                    <div>
                                                                        <p style={{margin: '0 0 0.2rem 0', fontSize: '0.8rem'}}>{doc.fileName}</p>
                                                                        <span style={{
                                                                            display: 'inline-block',
                                                                            padding: '0.2rem 0.5rem',
                                                                            borderRadius: '0.2rem',
                                                                            backgroundColor: doc.verified ? '#28a745' : '#ffc107',
                                                                            color: doc.verified ? 'white' : 'black',
                                                                            fontSize: '0.75rem',
                                                                            marginTop: '0.3rem',
                                                                            fontWeight: 'bold'
                                                                        }}>
                                                                            {doc.verified ? '✓ Verified' : '⚠ Pending'}
                                                                        </span>
                                                                    </div>
                                                                ) : (
                                                                    <button
                                                                        onClick={() => {
                                                                            setDocumentType(docType);
                                                                            setShowDocumentModal(true);
                                                                        }}
                                                                        style={{
                                                                            backgroundColor: 'var(--accent-color)',
                                                                            color: 'white',
                                                                            border: 'none',
                                                                            padding: '0.3rem 0.6rem',
                                                                            borderRadius: '0.2rem',
                                                                            cursor: 'pointer',
                                                                            fontSize: '0.8rem',
                                                                            fontWeight: 'bold',
                                                                            marginTop: '0.3rem'
                                                                        }}
                                                                    >
                                                                        Upload
                                                                    </button>
                                                                )}
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div style={{textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)'}}>
                                <i className="fas fa-car" style={{fontSize: '2rem', marginBottom: '1rem', display: 'block'}}></i>
                                <p>No vehicles added yet</p>
                                <p style={{fontSize: '0.9rem'}}>Add your first vehicle to get started!</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Document Upload Modal */}
            {showDocumentModal && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    zIndex: 1000
                }}>
                    <div style={{
                        backgroundColor: 'var(--surface-color)',
                        padding: '2rem',
                        borderRadius: '0.5rem',
                        maxWidth: '500px',
                        width: '90%',
                        boxShadow: '0 4px 20px rgba(0,0,0,0.3)'
                    }}>
                        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem'}}>
                            <h3 style={{margin: 0}}>Upload Document</h3>
                            <button
                                onClick={() => {
                                    setShowDocumentModal(false);
                                    setDocumentType('');
                                }}
                                style={{
                                    backgroundColor: 'transparent',
                                    border: 'none',
                                    fontSize: '1.5rem',
                                    cursor: 'pointer',
                                    color: 'var(--text-secondary)'
                                }}
                            >
                                ✕
                            </button>
                        </div>

                        <div style={{marginBottom: '1rem'}}>
                            <p style={{fontSize: '0.9rem', marginBottom: '0.5rem'}}>
                                Vehicle: <strong>{selectedVehicle}</strong>
                            </p>
                            <p style={{fontSize: '0.9rem'}}>
                                Document Type: <strong>{documentType === 'drivingLicense' ? 'Driving License' : documentType === 'registrationDocument' ? 'Registration' : 'Insurance'}</strong>
                            </p>
                        </div>

                        <div style={{
                            border: '2px dashed var(--accent-color)',
                            borderRadius: '0.5rem',
                            padding: '2rem',
                            textAlign: 'center',
                            cursor: 'pointer',
                            backgroundColor: 'var(--bg-color)',
                            marginBottom: '1rem'
                        }}>
                            <input
                                type="file"
                                id="documentInput"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={handleUploadDocument}
                                style={{display: 'none'}}
                            />
                            <label htmlFor="documentInput" style={{cursor: 'pointer', display: 'block'}}>
                                <i className="fas fa-cloud-upload-alt" style={{fontSize: '2rem', marginBottom: '0.5rem', color: 'var(--accent-color)', display: 'block'}}></i>
                                <p style={{margin: 0, fontWeight: 'bold'}}>Click to upload or drag and drop</p>
                                <p style={{margin: '0.5rem 0 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)'}}>Supported: PDF, JPG, PNG</p>
                            </label>
                        </div>

                        <button
                            onClick={() => {
                                setShowDocumentModal(false);
                                setDocumentType('');
                            }}
                            style={{
                                width: '100%',
                                padding: '0.75rem',
                                borderRadius: '0.5rem',
                                border: '1px solid var(--hover-color)',
                                backgroundColor: 'transparent',
                                color: 'var(--text-color)',
                                cursor: 'pointer',
                                fontWeight: 'bold'
                            }}
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

// Render App
ReactDOM.render(<App />, document.getElementById('root'));
