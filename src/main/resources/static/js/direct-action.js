/**
 * Direct action handlers for user activation/deactivation
 * This script bypasses the modal dialog completely and implements direct action buttons
 */

// Wait for the DOM to be loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('Direct action script loaded');

    // Add event listener to intercept the original reactivate/deactivate buttons
    document.addEventListener('click', function(e) {
        // Check if this is a reactivate/deactivate button in the user table
        if (e.target && (e.target.classList.contains('btn-success') || e.target.classList.contains('btn-danger'))) {
            const button = e.target.closest('button');
            if (button && (button.textContent.includes('Reactivate') || button.textContent.includes('Deactivate'))) {
                // Prevent the default action (opening the modal)
                e.preventDefault();
                e.stopPropagation();

                // Get the user ID from the button's onclick attribute
                const onclickAttr = button.getAttribute('onclick');
                if (onclickAttr && onclickAttr.includes('openDeleteModal')) {
                    // Extract userId and isActive from the onclick attribute
                    const match = onclickAttr.match(/openDeleteModal\((\d+),\s*(true|false)\)/);
                    if (match) {
                        const userId = match[1];
                        const isActive = match[2] === 'true';

                        console.log(`Direct action: userId=${userId}, isActive=${isActive}`);

                        // Show confirmation directly in the page
                        if (confirm(`Are you sure you want to ${isActive ? 'deactivate' : 'reactivate'} this user?`)) {
                            // Show loading state on the button
                            const originalHtml = button.innerHTML;
                            button.disabled = true;
                            button.innerHTML = '<span class="spinner-border spinner-border-sm" role="status"></span> Processing...';

                            // Call the API directly
                            performUserStatusChange(userId, isActive, function() {
                                // On success: reload the page
                                window.location.reload();
                            }, function(error) {
                                // On failure: show error and restore button
                                alert(`Error: ${error.message}`);
                                button.disabled = false;
                                button.innerHTML = originalHtml;
                            });
                        }
                    }
                }
                return false;
            }
        }
    }, true);  // Use capturing to intercept the event before it reaches the button
});

// Function to perform the actual API call
function performUserStatusChange(userId, isActive, onSuccess, onError) {
    const API_BASE_URL = '/api/users';
    const endpoint = isActive ?
        `${API_BASE_URL}/${userId}` :  // Deactivate
        `${API_BASE_URL}/${userId}/reactivate`;  // Reactivate

    console.log(`Calling API endpoint: ${endpoint}, method: ${isActive ? 'DELETE' : 'POST'}`);

    // Add an empty JSON body for POST requests to ensure proper content-type handling
    const options = {
        method: isActive ? 'DELETE' : 'POST',
        headers: {
            'Content-Type': 'application/json',
        }
    };

    // For POST requests (reactivation), add an empty body to ensure proper JSON formatting
    if (!isActive) {
        options.body = JSON.stringify({});
    }

    fetch(endpoint, options)
    .then(response => {
        console.log(`API response status: ${response.status}, statusText: ${response.statusText}`);

        if (!response.ok) {
            return response.text().then(text => {
                let errorMsg = `Failed to ${isActive ? 'deactivate' : 'reactivate'} user. Status: ${response.status}`;

                try {
                    // Try to parse as JSON to get error message
                    const errorData = JSON.parse(text);
                    if (errorData && errorData.error) {
                        errorMsg = errorData.error;
                    }
                } catch (e) {
                    // If not JSON, use text as is if available
                    if (text) {
                        errorMsg = text;
                    }
                }

                throw new Error(errorMsg);
            });
        }

        // Handle empty or JSON response
        return response.text().then(text => {
            if (!text) return {};
            try {
                return JSON.parse(text);
            } catch (e) {
                return { message: text };
            }
        });
    })
    .then(data => {
        console.log('Action successful:', data);
        if (onSuccess) onSuccess(data);
    })
    .catch(error => {
        console.error('Error:', error);
        if (onError) onError(error);
    });
}
