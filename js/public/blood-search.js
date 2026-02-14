/**
 * Blood Search Page JavaScript
 * Handles blood bank search by blood group
 */

document.addEventListener('DOMContentLoaded', async function() {
    const loadingIndicator = document.getElementById('loadingIndicator');
    const errorMessage = document.getElementById('errorMessage');
    const bloodBanksList = document.getElementById('bloodBanksList');
    const noResults = document.getElementById('noResults');
    const bloodGroupDisplay = document.getElementById('bloodGroupDisplay');

    // Get blood group from URL parameter
    const urlParams = new URLSearchParams(window.location.search);
    const bloodGroup = urlParams.get('group');

    if (!bloodGroup) {
        showError('errorMessage', 'No blood group specified. Please go back and select a blood group.');
        hideLoading('loadingIndicator');
        return;
    }

    // Update display
    bloodGroupDisplay.textContent = `Searching for ${bloodGroup} blood...`;

    try {
        showLoading('loadingIndicator');
        hideError('errorMessage');
        
        // Get user location for distance calculation
        const location = await getCurrentLocation();
        
        // Fetch blood banks from API
        const bloodBanks = await searchBloodBanks(bloodGroup);
        
        hideLoading('loadingIndicator');

        if (!bloodBanks || bloodBanks.length === 0) {
            noResults.style.display = 'block';
            bloodBanksList.innerHTML = '';
            return;
        }

        // Display blood banks
        displayBloodBanks(bloodBanks, bloodGroup);

    } catch (error) {
        hideLoading('loadingIndicator');
        showError('errorMessage', error.message || 'Failed to load blood banks. Please try again.');
        bloodBanksList.innerHTML = '';
        noResults.style.display = 'none';
    }
});

/**
 * Display blood bank cards
 */
function displayBloodBanks(bloodBanks, bloodGroup) {
    const bloodBanksList = document.getElementById('bloodBanksList');
    const noResults = document.getElementById('noResults');
    
    bloodBanksList.innerHTML = '';
    noResults.style.display = 'none';

    bloodBanks.forEach(bank => {
        const card = createBloodBankCard(bank, bloodGroup);
        bloodBanksList.appendChild(card);
    });
}

/**
 * Create a blood bank card element
 */
function createBloodBankCard(bank, bloodGroup) {
    const card = document.createElement('div');
    card.className = 'bloodbank-card';
    
    // Check if data is stale
    const isStale = isDataStale(bank.lastUpdated);
    if (isStale) {
        card.classList.add('warning');
    }

    const warningBadge = isStale 
        ? '<span class="warning-badge">⚠️ Data may be outdated</span>' 
        : '';

    // Get available units for the selected blood group
    const availableUnits = bank.availableUnits || 0;

    card.innerHTML = `
        <h3>${bank.name}${warningBadge}</h3>
        <div class="card-info">
            <div class="info-item">
                <span class="info-label">Distance:</span>
                <span class="info-value">${bank.distance.toFixed(1)} km</span>
            </div>
            <div class="info-item">
                <span class="info-label">${bloodGroup} Units Available:</span>
                <span class="info-value">${availableUnits}</span>
            </div>
            <div class="info-item">
                <span class="info-label">Contact:</span>
                <span class="info-value">${bank.contact}</span>
            </div>
            <div class="info-item">
                <span class="info-label">Last Updated:</span>
                <span class="info-value">${formatTimestamp(bank.lastUpdated)}</span>
            </div>
        </div>
        <a href="tel:${bank.contact}" class="btn-call">📞 Call Now</a>
    `;

    return card;
}
