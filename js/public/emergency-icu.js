/**
 * Emergency ICU Search Page JavaScript
 * Handles GPS location and hospital search
 */

document.addEventListener('DOMContentLoaded', async function() {
    const loadingIndicator = document.getElementById('loadingIndicator');
    const errorMessage = document.getElementById('errorMessage');
    const hospitalsList = document.getElementById('hospitalsList');
    const noResults = document.getElementById('noResults');

    try {
        // Get user's current location
        showLoading('loadingIndicator');
        hideError('errorMessage');
        
        const location = await getCurrentLocation();
        
        // Fetch hospitals from API
        const hospitals = await getEmergencyHospitals(location.lat, location.lng);
        
        hideLoading('loadingIndicator');

        if (!hospitals || hospitals.length === 0) {
            noResults.style.display = 'block';
            hospitalsList.innerHTML = '';
            return;
        }

        // Display hospitals
        displayHospitals(hospitals);

    } catch (error) {
        hideLoading('loadingIndicator');
        showError('errorMessage', error.message || 'Failed to load hospitals. Please try again.');
        hospitalsList.innerHTML = '';
        noResults.style.display = 'none';
    }
});

/**
 * Display hospital cards
 */
function displayHospitals(hospitals) {
    const hospitalsList = document.getElementById('hospitalsList');
    const noResults = document.getElementById('noResults');
    
    hospitalsList.innerHTML = '';
    noResults.style.display = 'none';

    hospitals.forEach(hospital => {
        const card = createHospitalCard(hospital);
        hospitalsList.appendChild(card);
    });
}

/**
 * Create a hospital card element
 */
function createHospitalCard(hospital) {
    const card = document.createElement('div');
    card.className = 'hospital-card';
    
    // Check if data is stale
    const isStale = isDataStale(hospital.lastUpdated);
    if (isStale) {
        card.classList.add('warning');
    }

    const warningBadge = isStale 
        ? '<span class="warning-badge">⚠️ Data may be outdated</span>' 
        : '';

    card.innerHTML = `
        <h3>${hospital.name}${warningBadge}</h3>
        <div class="card-info">
            <div class="info-item">
                <span class="info-label">Distance:</span>
                <span class="info-value">${hospital.distance.toFixed(1)} km</span>
            </div>
            <div class="info-item">
                <span class="info-label">ICU Beds Available:</span>
                <span class="info-value">${hospital.icuBeds}</span>
            </div>
            <div class="info-item">
                <span class="info-label">Contact:</span>
                <span class="info-value">${hospital.contact}</span>
            </div>
            <div class="info-item">
                <span class="info-label">Last Updated:</span>
                <span class="info-value">${formatTimestamp(hospital.lastUpdated)}</span>
            </div>
        </div>
        <a href="tel:${hospital.contact}" class="btn-call">📞 Call Now</a>
    `;

    return card;
}
