/**
 * API Service Layer
 * Handles all backend API calls. Supports demo mode when backend is unavailable.
 */

const API_BASE_URL = 'http://localhost:3000/api'; // Update with your backend URL

/** Demo credentials (use when backend is not running) */
const DEMO = {
    hospital: { id: 'hospital1', password: 'demo' },
    bloodbank: { id: 'bloodbank1', password: 'demo' },
};

/**
 * Generic API fetch function
 */
async function apiCall(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json',
        },
    };

    // Add auth token if available
    const token = localStorage.getItem('authToken');
    if (token) {
        defaultOptions.headers['Authorization'] = `Bearer ${token}`;
    }

    const config = { ...defaultOptions, ...options };

    try {
        const response = await fetch(url, config);
        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new Error(data.message || 'API request failed');
        }

        return data;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

/**
 * Default mock data for hospital (used when API fails or demo login)
 */
function getDefaultHospitalDemo(id) {
    return {
        id: id,
        name: 'City General Hospital',
        icuBeds: 5,
        oxygenBeds: 12,
        generalBeds: 50,
        contact: '9876543210',
        lastUpdated: new Date().toISOString(),
    };
}

/**
 * Default mock data for blood bank (used when API fails or demo login)
 */
function getDefaultBloodBankDemo(id) {
    return {
        id: id,
        name: 'City Blood Bank',
        aPositive: 10,
        aNegative: 4,
        bPositive: 8,
        bNegative: 3,
        oPositive: 15,
        oNegative: 5,
        abPositive: 6,
        abNegative: 2,
        contact: '9123456789',
        lastUpdated: new Date().toISOString(),
    };
}

/**
 * Public APIs - No authentication required
 */

/**
 * Mock emergency hospitals (shown when API is unavailable or for demo)
 */
function getMockEmergencyHospitals(lat, lng) {
    var now = new Date().toISOString();
    return [
        { id: 1, name: 'City General Hospital', distance: 1.2, icuBeds: 5, contact: '9876543210', lastUpdated: now },
        { id: 2, name: 'Central Medical Centre', distance: 2.4, icuBeds: 3, contact: '9876543211', lastUpdated: now },
        { id: 3, name: 'Metro Emergency Care', distance: 3.8, icuBeds: 4, contact: '9876543212', lastUpdated: now },
    ];
}

// Get hospitals with ICU availability near location (falls back to mock data when API fails)
async function getEmergencyHospitals(lat, lng) {
    try {
        return await apiCall(`/hospitals/emergency?lat=${lat}&lng=${lng}`);
    } catch (err) {
        return getMockEmergencyHospitals(lat, lng);
    }
}

/**
 * Mock blood bank search results (shown when API is unavailable or for demo)
 */
function getMockBloodBanksSearch(bloodGroup) {
    var now = new Date().toISOString();
    // Demo units per group for each bank (can be same for all groups in mock)
    var units = { 'A+': 5, 'A-': 2, 'B+': 4, 'B-': 1, 'O+': 8, 'O-': 3, 'AB+': 2, 'AB-': 1 };
    var availableUnits = units[bloodGroup] != null ? units[bloodGroup] : 3;
    return [
        { id: 1, name: 'City Blood Bank', distance: 1.5, availableUnits: availableUnits, contact: '9123456789', lastUpdated: now },
        { id: 2, name: 'Central Blood Donation Centre', distance: 2.8, availableUnits: Math.max(0, availableUnits - 1), contact: '9123456790', lastUpdated: now },
        { id: 3, name: 'Metro Blood Services', distance: 4.2, availableUnits: availableUnits + 2, contact: '9123456791', lastUpdated: now },
    ];
}

// Search blood banks by blood group (falls back to mock data when API fails)
async function searchBloodBanks(bloodGroup) {
    try {
        return await apiCall(`/bloodbanks/search?group=${encodeURIComponent(bloodGroup)}`);
    } catch (err) {
        return getMockBloodBanksSearch(bloodGroup);
    }
}

/**
 * Hospital Admin APIs
 */

// Hospital login (supports demo when backend unavailable)
async function hospitalLogin(hospitalId, password) {
    try {
        const response = await apiCall('/hospitals/login', {
            method: 'POST',
            body: JSON.stringify({ hospitalId, password }),
        });
        if (response.token) {
            localStorage.setItem('authToken', response.token);
            localStorage.setItem('userType', 'hospital');
            localStorage.setItem('hospitalId', response.hospitalId || hospitalId);
        }
        return response;
    } catch (err) {
        // Demo login: any ID with password "demo"
        if (password === 'demo' && hospitalId && hospitalId.trim()) {
            const id = hospitalId.trim();
            localStorage.setItem('authToken', 'demo-' + Date.now());
            localStorage.setItem('userType', 'hospital');
            localStorage.setItem('hospitalId', id);
            return { token: localStorage.getItem('authToken'), hospitalId: id };
        }
        throw err;
    }
}

// Update hospital availability (saves to localStorage in demo mode when API fails)
async function updateHospitalAvailability(hospitalId, data) {
    try {
        return await apiCall(`/hospitals/update/${hospitalId}`, {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    } catch (err) {
        const key = 'demoHospitalData_' + hospitalId;
        const existing = localStorage.getItem(key);
        const current = existing ? JSON.parse(existing) : getDefaultHospitalDemo(hospitalId);
        const updated = { ...current, ...data, lastUpdated: new Date().toISOString() };
        localStorage.setItem(key, JSON.stringify(updated));
        return updated;
    }
}

// Get hospital current data (falls back to demo data when API fails)
async function getHospitalData(hospitalId) {
    try {
        return await apiCall(`/hospitals/${hospitalId}`);
    } catch (err) {
        const key = 'demoHospitalData_' + hospitalId;
        const stored = localStorage.getItem(key);
        const data = stored ? JSON.parse(stored) : getDefaultHospitalDemo(hospitalId);
        return data;
    }
}

/**
 * Blood Bank Admin APIs
 */

// Blood bank login (supports demo when backend unavailable)
async function bloodBankLogin(bloodBankId, password) {
    try {
        const response = await apiCall('/bloodbanks/login', {
            method: 'POST',
            body: JSON.stringify({ bloodBankId, password }),
        });
        if (response.token) {
            localStorage.setItem('authToken', response.token);
            localStorage.setItem('userType', 'bloodbank');
            localStorage.setItem('bloodBankId', response.bloodBankId || bloodBankId);
        }
        return response;
    } catch (err) {
        if (password === 'demo' && bloodBankId && bloodBankId.trim()) {
            const id = bloodBankId.trim();
            localStorage.setItem('authToken', 'demo-' + Date.now());
            localStorage.setItem('userType', 'bloodbank');
            localStorage.setItem('bloodBankId', id);
            return { token: localStorage.getItem('authToken'), bloodBankId: id };
        }
        throw err;
    }
}

// Update blood bank availability (saves to localStorage in demo mode when API fails)
async function updateBloodBankAvailability(bloodBankId, data) {
    try {
        return await apiCall(`/bloodbanks/update/${bloodBankId}`, {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    } catch (err) {
        const key = 'demoBloodBankData_' + bloodBankId;
        const existing = localStorage.getItem(key);
        const current = existing ? JSON.parse(existing) : getDefaultBloodBankDemo(bloodBankId);
        const updated = { ...current, ...data, lastUpdated: new Date().toISOString() };
        localStorage.setItem(key, JSON.stringify(updated));
        return updated;
    }
}

// Get blood bank current data (falls back to demo data when API fails)
async function getBloodBankData(bloodBankId) {
    try {
        return await apiCall(`/bloodbanks/${bloodBankId}`);
    } catch (err) {
        const key = 'demoBloodBankData_' + bloodBankId;
        const stored = localStorage.getItem(key);
        const data = stored ? JSON.parse(stored) : getDefaultBloodBankDemo(bloodBankId);
        return data;
    }
}

/**
 * Utility function to logout
 */
function logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userType');
    localStorage.removeItem('hospitalId');
    localStorage.removeItem('bloodBankId');
    // Redirect to Admin Dashboard (works from both hospital and bloodbank dashboard pages)
    window.location.href = '../dashboard.html';
}
