# Emergency Hospital & Blood Availability System - Frontend

Vanilla HTML, CSS, and JavaScript frontend for the Emergency Hospital & Blood Availability Transparency System.

## 📁 Project Structure

```
frontend/
├── index.html                      # Homepage
├── pages/
│   ├── emergency-icu.html         # Emergency ICU search results
│   ├── blood-search.html          # Blood availability search results
│   ├── hospital/
│   │   ├── login.html             # Hospital admin login
│   │   └── dashboard.html         # Hospital admin dashboard
│   └── bloodbank/
│       ├── login.html              # Blood bank admin login
│       └── dashboard.html          # Blood bank admin dashboard
├── css/
│   ├── main.css                   # Main stylesheet
│   └── responsive.css             # Responsive/mobile styles
├── js/
│   ├── api.js                     # API service layer
│   ├── utils.js                   # Utility functions
│   ├── public/
│   │   ├── homepage.js            # Homepage logic
│   │   ├── emergency-icu.js       # Emergency ICU search logic
│   │   └── blood-search.js        # Blood search logic
│   ├── hospital-admin/
│   │   ├── login.js               # Hospital login logic
│   │   └── dashboard.js           # Hospital dashboard logic
│   └── bloodbank-admin/
│       ├── login.js               # Blood bank login logic
│       └── dashboard.js           # Blood bank dashboard logic
└── README.md                      # This file
```

## 🚀 Setup Instructions

### Prerequisites
- A web server (can use any local server)
- Backend API running (default: `http://localhost:3000/api`)

### Running the Frontend

#### Option 1: Using Python (if installed)
```bash
cd frontend
python -m http.server 8000
```
Then open `http://localhost:8000` in your browser.

#### Option 2: Using Node.js http-server
```bash
npm install -g http-server
cd frontend
http-server -p 8000
```

#### Option 3: Using VS Code Live Server
- Install "Live Server" extension in VS Code
- Right-click on `index.html` → "Open with Live Server"

#### Option 4: Using any web server
- Serve the `frontend` folder using any web server
- Ensure CORS is properly configured if backend is on different port

## ⚙️ Configuration

### API Base URL
Update the API base URL in `js/api.js`:
```javascript
const API_BASE_URL = 'http://localhost:3000/api'; // Change to your backend URL
```

## 📱 Features

### Public User Features
- ✅ Emergency ICU search with GPS location
- ✅ Blood availability search by blood group
- ✅ Hospital/Blood bank cards with distance, availability, contact
- ✅ Warning badges for stale data (>3 hours old)
- ✅ Direct call buttons (tel: links)

### Hospital Admin Features
- ✅ Login authentication
- ✅ Dashboard to update ICU, Oxygen, and General beds
- ✅ Contact number management
- ✅ Last updated timestamp display
- ✅ Form validation

### Blood Bank Admin Features
- ✅ Login authentication
- ✅ Dashboard to update all blood group units (A+, A-, B+, B-, O+, O-, AB+, AB-)
- ✅ Contact number management
- ✅ Last updated timestamp display
- ✅ Form validation

## 🎨 Design Features

- **Mobile-first responsive design**
- **Large emergency button** for easy access
- **Clean card-based layouts** for results
- **Warning indicators** for outdated data
- **Loading states** for async operations
- **Error handling** with user-friendly messages
- **Accessible forms** with proper labels

## 🔌 API Integration

The frontend expects the following API endpoints:

### Public APIs
- `GET /api/hospitals/emergency?lat={lat}&lng={lng}`
- `GET /api/bloodbanks/search?group={bloodGroup}`

### Hospital Admin APIs
- `POST /api/hospitals/login`
- `PUT /api/hospitals/update/{hospitalId}`
- `GET /api/hospitals/{hospitalId}`

### Blood Bank Admin APIs
- `POST /api/bloodbanks/login`
- `PUT /api/bloodbanks/update/{bloodBankId}`
- `GET /api/bloodbanks/{bloodBankId}`

## 🔐 Authentication

- Uses localStorage to store auth tokens
- Tokens are sent in Authorization header
- Automatic redirect to login if not authenticated

## 📝 Notes

- **GPS Location**: Requires HTTPS or localhost for geolocation API
- **CORS**: Ensure backend allows CORS from frontend origin
- **Browser Support**: Modern browsers with ES6+ support
- **No Build Step**: Pure vanilla JS - no compilation needed

## 🐛 Troubleshooting

### Geolocation not working
- Ensure you're using HTTPS or localhost
- Check browser permissions for location access

### API calls failing
- Verify backend is running
- Check API_BASE_URL in `js/api.js`
- Check browser console for CORS errors
- Verify network connectivity

### Styling issues
- Ensure CSS files are loading correctly
- Check browser console for 404 errors on CSS files

## 📄 License

This project is part of the Emergency Hospital & Blood Availability Transparency System.
