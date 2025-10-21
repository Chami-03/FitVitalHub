/**
 * Direct button binding script for user activation/deactivation
 * This script finds the "Reactivate User" button directly in the modal and binds a click handler
 */

// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('Modal button binding script loaded');

    // Set up a mutation observer to watch for when the confirmation modal appears
    const observer = new MutationObserver(function(mutations) {
        mutations.forEach(function(mutation) {
            if (mutation.addedNodes && mutation.addedNodes.length > 0) {
                // Check for modal being added to DOM
                const modal = document.querySelector('.modal.show');
                if (modal) {
                    // Check if this is a reactivate/deactivate modal
                    const title = modal.querySelector('.modal-title');
                    if (title && (title.textContent.includes('Reactivate') || title.textContent.includes('Deactivate'))) {
                        console.log('Confirmation modal detected:', title.textContent);

                        // Find the action button in the modal footer (green Reactivate User or red Deactivate User button)
                        const actionButton = Array.from(modal.querySelectorAll('.modal-footer button')).find(btn =>
                            (btn.classList.contains('btn-success') && btn.textContent.includes('Reactivate')) ||
                            (btn.classList.contains('btn-danger') && btn.textContent.includes('Deactivate'))
                        );

                        if (actionButton) {
                            console.log('Action button found:', actionButton.textContent);

                            // Get user ID and status from hidden fields
                            const userId = document.getElementById('deleteUserId').value;
                            const isActive = document.getElementById('userIsActive').value === 'true';

                            console.log('Found user ID:', userId, 'isActive:', isActive);

                            // Remove existing click handlers and add our own
                            actionButton.onclick = null;

                            // Add our direct click handler
                            actionButton.addEventListener('click', function(e) {
                                e.preventDefault();
                                e.stopPropagation();

                                console.log('Action button clicked');

                                // Show loading state
                                const originalText = actionButton.innerHTML;
                                actionButton.disabled = true;
                                actionButton.innerHTML = '<span class="spinner-border spinner-border-sm" role="status"></span> Processing...';

                                // Determine API endpoint
                                const API_BASE_URL = '/api/users';
                                const endpoint = isActive ?
                                    `${API_BASE_URL}/${userId}` : // Deactivate
                                    `${API_BASE_URL}/${userId}/reactivate`; // Reactivate

                                console.log('Calling endpoint:', endpoint);

                                // Send API request
                                fetch(endpoint, {
                                    method: isActive ? 'DELETE' : 'POST',
                                    headers: {
                                        'Content-Type': 'application/json',
                                    },
                                    body: JSON.stringify({}) // Send empty JSON object for proper content-type
                                })
                                .then(response => {
                                    console.log('API response status:', response.status);

                                    if (!response.ok) {
                                        throw new Error(`Failed to ${isActive ? 'deactivate' : 'reactivate'} user. Status: ${response.status}`);
                                    }

                                    return response.text().then(text => {
                                        if (!text) return {};
                                        try {
                                            return JSON.parse(text);
                                        } catch (e) {
                                            return {};
                                        }
                                    });
                                })
                                .then(data => {
                                    console.log('Success:', data);

                                    // Close modal
                                    const modalInstance = bootstrap.Modal.getInstance(modal);
                                    modalInstance.hide();

                                    // Show success message
                                    const alertDiv = document.createElement('div');
                                    alertDiv.className = 'alert alert-success alert-dismissible fade show';
                                    alertDiv.innerHTML = `
                                        <strong>Success!</strong> User ${isActive ? 'deactivated' : 'reactivated'} successfully.
                                        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                                    `;
                                    document.querySelector('.content').insertBefore(alertDiv, document.querySelector('.content').firstChild);

                                    // Reload user list after a short delay
                                    setTimeout(() => {
                                        window.location.reload();
                                    }, 1000);
                                })
                                .catch(error => {
                                    console.error('Error:', error);

                                    // Reset button state
                                    actionButton.disabled = false;
                                    actionButton.innerHTML = originalText;

                                    // Show error message
                                    alert(error.message);
                                });
                            });

                            console.log('Click handler attached to action button');
                        }
                    }
                }
            }
        });
    });

    // Start observing the document body for DOM changes
    observer.observe(document.body, {
        childList: true,
        subtree: true
    });
});
