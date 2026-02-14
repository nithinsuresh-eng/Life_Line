/**
 * Hospital Admin Login JavaScript
 */

document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('hospitalLoginForm');
    const loginError = document.getElementById('loginError');

    loginForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        hideError('loginError');
        
        const hospitalId = document.getElementById('hospitalId').value.trim();
        const password = document.getElementById('password').value;

        if (!hospitalId || !password) {
            showError('loginError', 'Please fill in all fields');
            return;
        }

        try {
            // Show loading state
            const submitBtn = loginForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Logging in...';
            submitBtn.disabled = true;

            await hospitalLogin(hospitalId, password);
            
            // Redirect to dashboard
            window.location.href = 'dashboard.html';

        } catch (error) {
            showError('loginError', error.message || 'Login failed. Please check your credentials.');
            
            // Re-enable button
            const submitBtn = loginForm.querySelector('button[type="submit"]');
            submitBtn.textContent = 'Login';
            submitBtn.disabled = false;
        }
    });
});
