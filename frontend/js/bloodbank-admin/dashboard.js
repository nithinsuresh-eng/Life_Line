/**
 * Blood Bank Admin Dashboard JavaScript
 */

document.addEventListener('DOMContentLoaded', async function() {
    // Check authentication
    if (!requireAuth('bloodbank')) {
        return;
    }

    const bloodBankId = localStorage.getItem('bloodBankId');
    const updateForm = document.getElementById('bloodBankUpdateForm');
    const updateError = document.getElementById('updateError');
    const updateSuccess = document.getElementById('updateSuccess');
    const logoutBtn = document.getElementById('logoutBtn');
    const lastUpdated = document.getElementById('lastUpdated');
    const bloodBankName = document.getElementById('bloodBankName');

    function renderSummary(data) {
        document.getElementById('sumAPlus').textContent = data.aPositive != null ? data.aPositive : '--';
        document.getElementById('sumAMinus').textContent = data.aNegative != null ? data.aNegative : '--';
        document.getElementById('sumBPlus').textContent = data.bPositive != null ? data.bPositive : '--';
        document.getElementById('sumBMinus').textContent = data.bNegative != null ? data.bNegative : '--';
        document.getElementById('sumOPlus').textContent = data.oPositive != null ? data.oPositive : '--';
        document.getElementById('sumOMinus').textContent = data.oNegative != null ? data.oNegative : '--';
        document.getElementById('sumABPlus').textContent = data.abPositive != null ? data.abPositive : '--';
        document.getElementById('sumABMinus').textContent = data.abNegative != null ? data.abNegative : '--';
        document.getElementById('summaryContact').textContent = data.contact || '--';
    }

    // Load current blood bank data
    try {
        const bloodBankData = await getBloodBankData(bloodBankId);
        
        // Populate form
        document.getElementById('aPositive').value = bloodBankData.aPositive ?? 0;
        document.getElementById('aNegative').value = bloodBankData.aNegative ?? 0;
        document.getElementById('bPositive').value = bloodBankData.bPositive ?? 0;
        document.getElementById('bNegative').value = bloodBankData.bNegative ?? 0;
        document.getElementById('oPositive').value = bloodBankData.oPositive ?? 0;
        document.getElementById('oNegative').value = bloodBankData.oNegative ?? 0;
        document.getElementById('abPositive').value = bloodBankData.abPositive ?? 0;
        document.getElementById('abNegative').value = bloodBankData.abNegative ?? 0;
        document.getElementById('contact').value = bloodBankData.contact || '';
        
        renderSummary(bloodBankData);
        
        if (bloodBankData.name) {
            bloodBankName.textContent = bloodBankData.name;
        }
        
        if (bloodBankData.lastUpdated) {
            lastUpdated.textContent = formatTimestamp(bloodBankData.lastUpdated);
        }
    } catch (error) {
        console.error('Failed to load blood bank data:', error);
        renderSummary({ aPositive: 0, aNegative: 0, bPositive: 0, bNegative: 0, oPositive: 0, oNegative: 0, abPositive: 0, abNegative: 0, contact: '' });
    }

    // Handle form submission
    updateForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        hideError('updateError');
        hideSuccess('updateSuccess');

        const updateData = {
            aPositive: parseInt(document.getElementById('aPositive').value) || 0,
            aNegative: parseInt(document.getElementById('aNegative').value) || 0,
            bPositive: parseInt(document.getElementById('bPositive').value) || 0,
            bNegative: parseInt(document.getElementById('bNegative').value) || 0,
            oPositive: parseInt(document.getElementById('oPositive').value) || 0,
            oNegative: parseInt(document.getElementById('oNegative').value) || 0,
            abPositive: parseInt(document.getElementById('abPositive').value) || 0,
            abNegative: parseInt(document.getElementById('abNegative').value) || 0,
            contact: document.getElementById('contact').value.trim(),
        };

        // Validate inputs
        const bloodGroups = ['aPositive', 'aNegative', 'bPositive', 'bNegative', 
                            'oPositive', 'oNegative', 'abPositive', 'abNegative'];
        
        for (const group of bloodGroups) {
            if (updateData[group] < 0) {
                showError('updateError', 'Blood unit counts cannot be negative');
                return;
            }
        }

        if (!validatePhoneNumber(updateData.contact)) {
            showError('updateError', 'Please enter a valid 10-digit contact number');
            return;
        }

        try {
            // Show loading state
            const submitBtn = updateForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Updating...';
            submitBtn.disabled = true;

            await updateBloodBankAvailability(bloodBankId, updateData);
            
            lastUpdated.textContent = formatTimestamp(new Date().toISOString());
            renderSummary(updateData);
            
            showSuccess('updateSuccess', 'Blood availability updated successfully!');
            
            // Re-enable button
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;

        } catch (error) {
            showError('updateError', error.message || 'Failed to update availability. Please try again.');
            
            // Re-enable button
            const submitBtn = updateForm.querySelector('button[type="submit"]');
            submitBtn.textContent = 'Update Blood Availability';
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
