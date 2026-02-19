# Smart Traffic Management System

A responsive AI-powered traffic management dashboard built with HTML, CSS, JavaScript, and React. The system uses sample/dummy data to simulate real-time traffic monitoring, route planning, public transport tracking, and emergency vehicle routing.

## Features

### 1. **Home Dashboard**
- Summary cards showing:
  - High Traffic Areas Count
  - Active Emergency Vehicles
  - Available Public Transport
  - Average City Travel Time
- Traffic level indicators with color coding
- Real-time notification system

### 2. **Traffic Map**
- Interactive map powered by Leaflet.js
- Color-coded traffic congestion zones:
  - 🟢 Green = Low traffic (0-30%)
  - 🟡 Yellow = Medium traffic (31-70%)
  - 🔴 Red = High traffic (71-100%)
- Detailed pop-ups showing:
  - Vehicle count
  - Average speed
  - Congestion percentage

### 3. **Route Planner**
- Select source and destination from dropdown
- Calculates and displays:
  - Distance
  - Estimated travel time
  - Traffic level on route
- Uses predefined routes from `routesData.json`

### 4. **Public Transport**
- Real-time bus and metro tracking
- Shows for each vehicle:
  - Vehicle ID and type (Bus/Metro)
  - Route information
  - Current location and next stop
  - Arrival time
  - Seat availability status
- Color-coded status badges:
  - Available (Green)
  - Limited (Yellow)
  - Full (Red)

### 5. **Emergency Mode**
- Toggle to activate emergency routing
- Priority routing visualization on map
- Active emergency vehicles tracking:
  - Ambulances
  - Fire trucks
  - Police vehicles
- Priority levels: Critical, High, Medium
- Animated alerts and notifications

### 6. **Analytics Dashboard**
- Three interactive charts using Chart.js:
  - **Bar Chart**: Traffic by Area (vehicle counts)
  - **Line Chart**: Peak Hour Congestion (hourly trends)
  - **Pie Chart**: Vehicle Density Distribution
- Dark theme optimized visualizations

### 7. **Notification System**
- Auto-generated alerts every 8 seconds
- Notification types:
  - Traffic alerts (Yellow)
  - Accidents (Red)
  - Route cleared (Green)
- Dismissible notifications
- Timestamp on each alert

## Technology Stack

- **HTML5** - Structure
- **CSS3** - Styling with dark theme
- **JavaScript (React)** - Component-based architecture
- **Leaflet.js** - Interactive maps
- **Chart.js** - Data visualization
- **Font Awesome** - Icons

## Project Structure

```
Traffic_prob_solv/
│
├── index.html              # Main HTML file
├── styles.css              # Complete styling (dark theme)
├── app.js                  # React application with all components
├── README.md              # This file
│
└── data/                   # Sample JSON data
    ├── trafficData.json    # Traffic congestion data (12 locations)
    ├── transportData.json  # Bus and metro data (10 vehicles)
    ├── emergencyData.json  # Emergency vehicles (5 vehicles)
    ├── analyticsData.json  # Analytics charts data
    └── routesData.json     # Predefined routes (8 routes)
```

## Installation & Setup

### Option 1: Simple File Opening
1. Download all files
2. Open `index.html` directly in a modern web browser (Chrome, Firefox, Edge)
3. The application will load all resources from CDNs

### Option 2: Local Server (Recommended)
If you encounter CORS issues with JSON files, use a local server:

### Option 3: Full App Server (Required for Police Profile Save)
To use police profile update features (name, designation, station, city, profile picture), run the Node backend:

```bash
npm install
npm start
```

Then open: `http://localhost:8000`

**Using Python:**
```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```

**Using Node.js (http-server):**
```bash
npx http-server -p 8000
```

**Using PHP:**
```bash
php -S localhost:8000
```

Then open: `http://localhost:8000` in your browser

## Usage Guide

### Navigating the Dashboard
- Click on menu items in the navigation bar to switch between pages
- On mobile, click the hamburger icon (☰) to open the menu

### Viewing Traffic
1. Go to **Traffic Map** page
2. Click on colored circles to see detailed traffic information
3. Zoom and pan the map to explore different areas

### Planning a Route
1. Go to **Route Planner** page
2. Select a source location
3. Select a destination location
4. Click "Calculate Route"
5. View distance, time, and traffic level

### Checking Public Transport
1. Go to **Public Transport** page
2. Scroll through available buses and metro services
3. Check seat availability and arrival times

### Activating Emergency Mode
1. Go to **Emergency Alerts** page
2. Toggle the emergency switch ON
3. View active emergency vehicles on the map
4. See priority routing and estimated times

### Viewing Analytics
1. Go to **Analytics** page
2. View three different charts:
   - Traffic distribution across areas
   - Peak hour congestion patterns
   - Vehicle type distribution

## Sample Data Overview

### Traffic Data (12 Locations)
- MG Road, Koramangala, Indiranagar
- Electronic City, Whitefield, Hebbal
- Jayanagar, Marathahalli, JP Nagar
- Banashankari, Silk Board, Yelahanka

### Transport (10 Vehicles)
- 7 Buses
- 3 Metro trains

### Emergency Vehicles (5)
- 2 Ambulances
- 2 Fire Trucks
- 1 Police Vehicle

### Routes (8 Predefined)
- Various combinations between major locations

## Customization

### Adding New Traffic Locations
Edit `data/trafficData.json`:
```json
{
  "id": 13,
  "area": "New Area Name",
  "lat": 12.xxxx,
  "lng": 77.xxxx,
  "traffic_level": "Medium",
  "vehicle_count": 200,
  "average_speed": 25,
  "congestion_percentage": 55
}
```

### Adding New Routes
Edit `data/routesData.json`:
```json
{
  "source": "Location A",
  "destination": "Location B",
  "distance": "10 km",
  "estimated_time": "25 mins",
  "traffic_level": "Medium"
}
```

### Changing Colors
Edit `styles.css` CSS variables:
```css
:root {
    --primary-bg: #0a0e27;
    --accent-color: #00d4ff;
    --success-color: #00ff88;
    --warning-color: #ffd700;
    --danger-color: #ff4444;
}
```

## Features Breakdown

### Responsive Design
- Desktop: Full layout with sidebar navigation
- Tablet: Adaptive grid layouts
- Mobile: Hamburger menu, stacked cards, optimized maps

### Dark Theme
- Eye-friendly dark color scheme
- Cyan (#00d4ff) accent color
- Smooth gradients and shadows
- High contrast for readability

### Interactive Elements
- Hover effects on cards and buttons
- Animated notifications (slide-in)
- Toggle switches
- Map markers with popups
- Chart tooltips

### Simulated Real-Time Updates
- Notifications appear every 8 seconds
- Random selection from predefined alerts
- Auto-dismiss after 5 notifications max

## Browser Support

- ✅ Chrome (90+)
- ✅ Firefox (88+)
- ✅ Safari (14+)
- ✅ Edge (90+)

## Performance

- Lightweight: No backend required
- Fast loading: CDN resources
- Efficient: React component updates
- Smooth: CSS transitions and animations

## Troubleshooting

### JSON Files Not Loading
- Ensure you're using a local server (see Installation)
- Check browser console for errors
- Verify all JSON files are in the `data/` folder

### Map Not Displaying
- Check internet connection (Leaflet.js uses online tiles)
- Ensure Leaflet.js CDN is accessible
- Check browser console for errors

### Charts Not Rendering
- Verify Chart.js CDN is loaded
- Check `analyticsData.json` format
- Ensure canvas elements are present

### Responsive Issues
- Clear browser cache
- Check viewport meta tag in HTML
- Test in different screen sizes using DevTools

## Future Enhancements

Potential features to add:
- User authentication
- Save favorite routes
- Historical traffic data
- Weather integration
- Multi-language support
- Dark/Light theme toggle
- Export analytics reports
- Voice navigation
- Traffic predictions using AI

## Credits

- **Maps**: OpenStreetMap contributors
- **Icons**: Font Awesome
- **Charts**: Chart.js
- **Map Library**: Leaflet.js
- **Framework**: React

## License

This project is open source and available for educational purposes.

## Contact

For questions or suggestions, please create an issue in the repository.

---

**Made with ❤️ for Smart City Traffic Management**
