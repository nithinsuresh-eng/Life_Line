/**
 * Hospital Admin Dashboard JavaScript
 */

document.addEventListener('DOMContentLoaded', async function() {
    // Check authentication
    if (!requireAuth('hospital')) {
        return;
    }

    const hospitalId = localStorage.getItem('hospitalId');
    const updateForm = document.getElementById('hospitalUpdateForm');
    const updateError = document.getElementById('updateError');
    const updateSuccess = document.getElementById('updateSuccess');
    const logoutBtn = document.getElementById('logoutBtn');
    const lastUpdated = document.getElementById('lastUpdated');
    const hospitalName = document.getElementById('hospitalName');

    function renderSummary(data) {
        document.getElementById('summaryIcu').textContent = data.icuBeds != null ? data.icuBeds : '--';
        document.getElementById('summaryOxygen').textContent = data.oxygenBeds != null ? data.oxygenBeds : '--';
        document.getElementById('summaryGeneral').textContent = data.generalBeds != null ? data.generalBeds : '--';
        document.getElementById('summaryContact').textContent = data.contact || '--';
    }

    // Load current hospital data
    try {
        const hospitalData = await getHospitalData(hospitalId);
        
        // Populate form
        document.getElementById('icuBeds').value = hospitalData.icuBeds ?? 0;
        document.getElementById('oxygenBeds').value = hospitalData.oxygenBeds ?? 0;
        document.getElementById('generalBeds').value = hospitalData.generalBeds ?? 0;
        document.getElementById('contact').value = hospitalData.contact || '';
        
        // Summary cards
        renderSummary(hospitalData);
        
        if (hospitalData.name) {
            hospitalName.textContent = hospitalData.name;
        }
        
        if (hospitalData.lastUpdated) {
            lastUpdated.textContent = formatTimestamp(hospitalData.lastUpdated);
        }
    } catch (error) {
        console.error('Failed to load hospital data:', error);
        renderSummary({ icuBeds: 0, oxygenBeds: 0, generalBeds: 0, contact: '' });
    }

    // Handle form submission
    updateForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        hideError('updateError');
        hideSuccess('updateSuccess');

        const icuBeds = parseInt(document.getElementById('icuBeds').value);
        const oxygenBeds = parseInt(document.getElementById('oxygenBeds').value);
        const generalBeds = parseInt(document.getElementById('generalBeds').value);
        const contact = document.getElementById('contact').value.trim();

        // Validate inputs
        if (icuBeds < 0 || oxygenBeds < 0 || generalBeds < 0) {
            showError('updateError', 'Bed counts cannot be negative');
            return;
        }

        if (!validatePhoneNumber(contact)) {
            showError('updateError', 'Please enter a valid 10-digit contact number');
            return;
        }

        try {
            // Show loading state
            const submitBtn = updateForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Updating...';
            submitBtn.disabled = true;

            const updateData = {
                icuBeds,
                oxygenBeds,
                generalBeds,
                contact,
            };

            await updateHospitalAvailability(hospitalId, updateData);
            
            // Update last updated timestamp and summary cards
            lastUpdated.textContent = formatTimestamp(new Date().toISOString());
            renderSummary(updateData);
            
            showSuccess('updateSuccess', 'Availability updated successfully!');
            
            // Re-enable button
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;

        } catch (error) {
            showError('updateError', error.message || 'Failed to update availability. Please try again.');
            
            // Re-enable button
            const submitBtn = updateForm.querySelector('button[type="submit"]');
            submitBtn.textContent = 'Update Availability';
            submitBtn.disabled = false;
        }
    });

    // Handle logout
    logoutBtn.addEventListener('click', function() {
        if (confirm('Are you sure you want to logout?')) {
            logout();
        }
    });
});
