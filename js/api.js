/**
 * API Service Layer
 * Handles all backend API calls
 */

const API_BASE_URL = 'http://localhost:3000/api'; // Update with your backend URL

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
        const data = await response.json();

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
 * Public APIs - No authentication required
 */

// Get hospitals with ICU availability near location
async function getEmergencyHospitals(lat, lng) {
    return apiCall(`/hospitals/emergency?lat=${lat}&lng=${lng}`);
}

// Search blood banks by blood group
async function searchBloodBanks(bloodGroup) {
    return apiCall(`/bloodbanks/search?group=${bloodGroup}`);
}

/**
 * Hospital Admin APIs
 */

// Hospital login
async function hospitalLogin(hospitalId, password) {
    const response = await apiCall('/hospitals/login', {
        method: 'POST',
        body: JSON.stringify({ hospitalId, password }),
    });
    
    // Store token if provided
    if (response.token) {
        localStorage.setItem('authToken', response.token);
        localStorage.setItem('userType', 'hospital');
        localStorage.setItem('hospitalId', response.hospitalId || hospitalId);
    }
    
    return response;
}

// Update hospital availability
async function updateHospitalAvailability(hospitalId, data) {
    return apiCall(`/hospitals/update/${hospitalId}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    });
}

// Get hospital current data
async function getHospitalData(hospitalId) {
    return apiCall(`/hospitals/${hospitalId}`);
}

/**
 * Blood Bank Admin APIs
 */

// Blood bank login
async function bloodBankLogin(bloodBankId, password) {
    const response = await apiCall('/bloodbanks/login', {
        method: 'POST',
        body: JSON.stringify({ bloodBankId, password }),
    });
    
    // Store token if provided
    if (response.token) {
        localStorage.setItem('authToken', response.token);
        localStorage.setItem('userType', 'bloodbank');
        localStorage.setItem('bloodBankId', response.bloodBankId || bloodBankId);
    }
    
    return response;
}

// Update blood bank availability
async function updateBloodBankAvailability(bloodBankId, data) {
    return apiCall(`/bloodbanks/update/${bloodBankId}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    });
}

// Get blood bank current data
async function getBloodBankData(bloodBankId) {
    return apiCall(`/bloodbanks/${bloodBankId}`);
}

/**
 * Utility function to logout
 */
function logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userType');
    localStorage.removeItem('hospitalId');
    localStorage.removeItem('bloodBankId');
    window.location.href = '../index.html';
}
