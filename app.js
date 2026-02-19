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
            />
            <div className="container">
                {currentPage === 'home' && <HomePage />}
                {currentPage === 'traffic-map' && <TrafficMapPage />}
                {currentPage === 'route-planner' && <RoutePlannerPage />}
                {currentPage === 'public-transport' && <PublicTransportPage />}
                {currentPage === 'emergency' && <EmergencyPage />}
                {currentPage === 'analytics' && <AnalyticsPage />}
            </div>
        </div>
    );
}

// Navbar Component
function Navbar({ currentPage, setCurrentPage, menuOpen, setMenuOpen, userSession, notifications, removeNotification }) {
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
        { id: 'public-transport', label: 'Public Transport', icon: 'fa-bus' },
        { id: 'emergency', label: 'Emergency Alerts', icon: 'fa-exclamation-triangle' },
        { id: 'analytics', label: 'Analytics', icon: 'fa-chart-bar' }
    ];

    return (
        <nav className="navbar">
            <div className="logo">
                <i className="fas fa-traffic-light"></i>
                Smart Traffic AI
            </div>
            <div className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)}>
                <i className={`fas ${menuOpen ? 'fa-times' : 'fa-bars'}`}></i>
            </div>
            <ul className={`nav-menu ${menuOpen ? 'active' : ''}`}>
                {menuItems.map(item => (
                    <li 
                        key={item.id}
                        className={currentPage === item.id ? 'active' : ''}
                        onClick={() => {
                            setCurrentPage(item.id);
                            setMenuOpen(false);
                        }}
                    >
                        <i className={`fas ${item.icon}`}></i> {item.label}
                    </li>
                ))}
                <li className="notification-nav-item">
                    <button className="notification-bell" onClick={toggleNotifications}>
                        <i className="fas fa-bell"></i>
                        {unreadCount > 0 && <span className="notification-badge">{unreadCount}</span>}
                    </button>
                    {showNotifications && (
                        <div className="notification-dropdown">
                            <div className="notification-dropdown-header">
                                <span>Notifications</span>
                                <button className="notification-clear" onClick={() => setUnreadCount(0)}>
                                    Mark Read
                                </button>
                            </div>
                            {notifications.length === 0 && (
                                <div className="notification-dropdown-empty">No notifications yet</div>
                            )}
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
                    )}
                </li>
                {session && (
                    <>
                        <li style={{borderLeft: '1px solid var(--border-color)', paddingLeft: '15px', marginLeft: '15px'}}>
                            <i className="fas fa-user-circle"></i> {session.name}
                        </li>
                        <li>
                            <button 
                                onClick={() => logout()}
                                style={{
                                    background: 'linear-gradient(135deg, var(--accent-color), #00b8e6)',
                                    color: 'var(--primary-bg)',
                                    border: 'none',
                                    padding: '8px 15px',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                    fontWeight: '600',
                                    transition: 'all 0.3s ease'
                                }}
                            >
                                <i className="fas fa-sign-out-alt"></i> Logout
                            </button>
                        </li>
                    </>
                )}
            </ul>
        </nav>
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
        publicTransport: 0,
        avgTravelTime: '0 mins'
    });

    useEffect(() => {
        // Simulate loading dashboard data
        Promise.all([
            fetch('data/trafficData.json').then(r => r.json()),
            fetch('data/emergencyData.json').then(r => r.json()),
            fetch('data/transportData.json').then(r => r.json())
        ]).then(([traffic, emergency, transport]) => {
            const highTraffic = traffic.filter(t => t.traffic_level === 'High').length;
            const activeEmergency = emergency.filter(e => e.status === 'active').length;
            const availableTransport = transport.filter(t => t.status === 'available').length;
            const avgSpeed = traffic.reduce((acc, t) => acc + t.average_speed, 0) / traffic.length;
            const avgTime = Math.round(60 / avgSpeed * 10);

            setDashboardData({
                highTrafficAreas: highTraffic,
                emergencyVehicles: activeEmergency,
                publicTransport: availableTransport,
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
                    <div className="card-icon" style={{color: '#00ff88'}}>
                        <i className="fas fa-bus-alt"></i>
                    </div>
                    <div className="card-title">Available Public Transport</div>
                    <div className="card-value">{dashboardData.publicTransport}</div>
                    <div className="card-subtitle">Buses and metro services</div>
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
    const [source, setSource] = useState('');
    const [destination, setDestination] = useState('');
    const [routeResult, setRouteResult] = useState(null);
    const [locations, setLocations] = useState([]);

    useEffect(() => {
        Promise.all([
            fetch('data/routesData.json').then(r => r.json()),
            fetch('data/trafficData.json').then(r => r.json())
        ]).then(([routesData, trafficData]) => {
            setRoutes(routesData);
            setLocations(trafficData.map(t => t.area));
        });
    }, []);

    const calculateRoute = () => {
        if (!source || !destination) {
            alert('Please select both source and destination');
            return;
        }

        const route = routes.find(r => 
            r.source === source && r.destination === destination
        );

        if (route) {
            setRouteResult(route);
        } else {
            // Generate a random route if exact match not found
            setRouteResult({
                source,
                destination,
                distance: `${(Math.random() * 20 + 5).toFixed(1)} km`,
                estimated_time: `${Math.floor(Math.random() * 40 + 20)} mins`,
                traffic_level: ['Low', 'Medium', 'High'][Math.floor(Math.random() * 3)]
            });
        }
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
                    <button className="btn btn-primary" onClick={calculateRoute}>
                        <i className="fas fa-search"></i> Calculate Route
                    </button>
                </div>

                {routeResult && (
                    <div className="route-result">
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
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

// Public Transport Page Component
function PublicTransportPage() {
    const [transport, setTransport] = useState([]);

    useEffect(() => {
        fetch('data/transportData.json')
            .then(r => r.json())
            .then(data => setTransport(data));
    }, []);

    return (
        <div>
            <div className="page-header">
                <h1>Public Transport</h1>
                <p>Live updates on buses and metro services</p>
            </div>

            <div className="transport-list">
                {transport.map(item => (
                    <div key={item.id} className="transport-item">
                        <div className="transport-icon" style={{
                            color: item.type === 'bus' ? '#00d4ff' : '#00ff88'
                        }}>
                            <i className={`fas ${item.type === 'bus' ? 'fa-bus' : 'fa-train'}`}></i>
                        </div>
                        <div className="transport-details">
                            <h3>{item.id}</h3>
                            <p><i className="fas fa-route"></i> {item.route}</p>
                            <p><i className="fas fa-map-marker-alt"></i> Current: {item.current_location}</p>
                            <p><i className="fas fa-arrow-right"></i> Next Stop: {item.next_stop}</p>
                            <p><i className="fas fa-clock"></i> Arrival: {item.arrival_time}</p>
                        </div>
                        <div className="transport-status">
                            <span className={`status-badge status-${item.status}`}>
                                {item.status.toUpperCase()}
                            </span>
                            <div style={{marginTop: '0.5rem'}}>
                                <strong>{item.seats_available}/{item.total_seats}</strong> seats
                            </div>
                        </div>
                    </div>
                ))}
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

// Render App
ReactDOM.render(<App />, document.getElementById('root'));
