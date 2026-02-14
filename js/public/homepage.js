/**
 * Homepage JavaScript
 * Handles blood group search navigation
 */

document.addEventListener('DOMContentLoaded', function() {
    const bloodGroupSelect = document.getElementById('bloodGroup');
    const searchBloodBtn = document.getElementById('searchBloodBtn');

    // Handle blood search button click
    searchBloodBtn.addEventListener('click', function() {
        const selectedGroup = bloodGroupSelect.value;
        
        if (!selectedGroup) {
            alert('Please select a blood group');
            return;
        }

        // Navigate to blood search page with query parameter
        window.location.href = `pages/blood-search.html?group=${selectedGroup}`;
    });
});
