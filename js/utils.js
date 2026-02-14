/**
 * Utility Functions
 * Common helper functions used across the application
 */

/**
 * Get user's current GPS location
 * Returns a promise that resolves to { lat, lng }
 */
function getCurrentLocation() {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            reject(new Error('Geolocation is not supported by your browser'));
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                resolve({
                    lat: position.coords.latitude,
                    lng: position.coords.longitude,
                });
            },
            (error) => {
                reject(new Error('Unable to retrieve your location. Please enable location services.'));
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0,
            }
        );
    });
}

/**
 * Calculate time difference in hours from a timestamp
 */
function getHoursSinceUpdate(timestamp) {
    const now = new Date();
    const updated = new Date(timestamp);
    const diffMs = now - updated;
    const diffHours = diffMs / (1000 * 60 * 60);
    return diffHours;
}

/**
 * Format timestamp to readable date/time string
 */
function formatTimestamp(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

/**
 * Check if data is stale (older than 3 hours)
 */
function isDataStale(timestamp) {
    return getHoursSinceUpdate(timestamp) > 3;
}

/**
 * Show loading indicator
 */
function showLoading(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
        element.style.display = 'block';
    }
}

/**
 * Hide loading indicator
 */
function hideLoading(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
        element.style.display = 'none';
    }
}

/**
 * Show error message
 */
function showError(elementId, message) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = message;
        element.style.display = 'block';
    }
}

/**
 * Hide error message
 */
function hideError(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
        element.style.display = 'none';
    }
}

/**
 * Show success message
 */
function showSuccess(elementId, message) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = message;
        element.style.display = 'block';
        // Auto-hide after 3 seconds
        setTimeout(() => {
            hideSuccess(elementId);
        }, 3000);
    }
}

/**
 * Hide success message
 */
function hideSuccess(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
        element.style.display = 'none';
    }
}

/**
 * Validate phone number (10 digits)
 */
function validatePhoneNumber(phone) {
    const phoneRegex = /^[0-9]{10}$/;
    return phoneRegex.test(phone);
}

/**
 * Check if user is authenticated
 */
function isAuthenticated() {
    return !!localStorage.getItem('authToken');
}

/**
 * Redirect to login if not authenticated
 */
function requireAuth(userType) {
    if (!isAuthenticated()) {
        if (userType === 'hospital') {
            window.location.href = 'pages/hospital/login.html';
        } else if (userType === 'bloodbank') {
            window.location.href = 'pages/bloodbank/login.html';
        }
        return false;
    }
    return true;
}
