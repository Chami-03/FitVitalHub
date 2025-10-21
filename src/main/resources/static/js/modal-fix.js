/**
 * FitVitalHub - Modal Button Fix
 * This script fixes the reactivate/deactivate button functionality by directly targeting the button elements
 */

// Wait for DOM to be fully loaded
document.addEventListener("DOMContentLoaded", function() {
    console.log("Modal fix script loaded");

    // Set up a mutation observer to detect when new elements are added to the DOM
    const observer = new MutationObserver(function(mutations) {
        mutations.forEach(function(mutation) {
            // Check if nodes were added
            if (mutation.addedNodes && mutation.addedNodes.length > 0) {
                // Check for the reactivate button being added to DOM
                const reactivateButton = document.querySelector('button.btn-success:contains("Reactivate User")');
                if (reactivateButton) {
                    console.log("Reactivate button found and patched");
                    patchButton(reactivateButton);
                }

                // Check for the deactivate button being added to DOM
                const deactivateButton = document.querySelector('button.btn-danger:contains("Deactivate User")');
                if (deactivateButton) {
                    console.log("Deactivate button found and patched");
                    patchButton(deactivateButton);
                }
            }
        });
    });

    // Start observing the entire document for changes
    observer.observe(document.body, {
        childList: true,
        subtree: true
    });

    // Add jQuery-like contains selector to standard querySelector
    if (!Element.prototype.matches) {
        Element.prototype.matches = Element.prototype.msMatchesSelector ||
                                    Element.prototype.webkitMatchesSelector;
    }

    if (!document.querySelector(':contains')) {
        // Add :contains selector to querySelector
        document.addEventListener('DOMContentLoaded', function() {
            const contains = function(selector) {
                return Array.from(document.querySelectorAll(selector)).filter(el =>
                    el.textContent.includes('Reactivate User') || el.textContent.includes('Deactivate User')
                );
            };
            document.querySelector = (function(originalQuerySelector) {
                return function(selector) {
                    if (selector.includes(':contains')) {
                        const baseSelector = selector.split(':contains')[0];
                        const searchText = selector.split(':contains(')[1].replace(/["')]/g, '');
                        const elements = document.querySelectorAll(baseSelector);
                        return Array.from(elements).find(el => el.textContent.includes(searchText));
                    } else {
                        return originalQuerySelector.call(this, selector);
                    }
                };
            })(document.querySelector);
        });
    }

    // Additional direct approach to find any buttons that might appear after page load
    setInterval(function() {
        checkAndPatchButtons();
    }, 1000); // Check every second
});

// Function to patch a button with a click handler
function patchButton(button) {
    if (button && !button.hasAttribute('data-patched')) {
        console.log("Patching button:", button.textContent);

        // Mark as patched to avoid duplicate handlers
        button.setAttribute('data-patched', 'true');

        // Replace existing click handlers
        button.onclick = function(event) {
            event.preventDefault();
            event.stopPropagation();

            console.log("Button clicked:", button.textContent);

            // Get the user ID and active status from the hidden fields
            const userId = document.getElementById('deleteUserId').value;
            const isActive = document.getElementById('userIsActive').value === 'true';

            console.log("User ID:", userId, "isActive:", isActive);

            // Determine if this is a reactivate or deactivate operation
            const isReactivate = button.textContent.includes('Reactivate');

            // Show processing state
            const originalText = button.textContent;
            button.disabled = true;
            button.innerHTML = '<span class="spinner-border spinner-border-sm" role="status"></span> Processing...';

            // Determine the correct endpoint
            const API_BASE_URL = '/api/users';
            const endpoint = isReactivate
                ? `${API_BASE_URL}/${userId}/reactivate`
                : `${API_BASE_URL}/${userId}`;

            console.log("Calling endpoint:", endpoint, "Method:", isReactivate ? 'POST' : 'DELETE');

            // Make the API call
            fetch(endpoint, {
                method: isReactivate ? 'POST' : 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                }
            })
            .then(response => {
                console.log("Response status:", response.status);
                if (!response.ok) {
                    throw new Error(`Failed to ${isReactivate ? 'reactivate' : 'deactivate'} user. Status: ${response.status}`);
                }
                return response.text().then(text => text ? JSON.parse(text) : {});
            })
            .then(data => {
                console.log("Success:", data);

                // Show success message
                const alertDiv = document.createElement('div');
                alertDiv.className = 'alert alert-success alert-dismissible fade show';
                alertDiv.role = 'alert';
                alertDiv.innerHTML = `
                    User ${isReactivate ? 'reactivated' : 'deactivated'} successfully
                    <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                `;
                document.querySelector('.content').insertBefore(alertDiv, document.querySelector('.content').firstChild);

                // Auto dismiss after 5 seconds
                setTimeout(() => {
                    alertDiv.classList.remove('show');
                    setTimeout(() => alertDiv.remove(), 300);
                }, 5000);

                // Close the modal
                const modal = bootstrap.Modal.getInstance(document.querySelector('.modal.show'));
                if (modal) modal.hide();

                // Reload the page to refresh the user list
                setTimeout(() => {
                    window.location.reload();
                }, 500);
            })
            .catch(error => {
                console.error("Error:", error);

                // Show error message
                const alertDiv = document.createElement('div');
                alertDiv.className = 'alert alert-danger alert-dismissible fade show';
                alertDiv.role = 'alert';
                alertDiv.innerHTML = `
                    Error: ${error.message}
                    <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                `;
                document.querySelector('.content').insertBefore(alertDiv, document.querySelector('.content').firstChild);

                // Reset button
                button.disabled = false;
                button.textContent = originalText;
            });

            return false;
        };
    }
}

// Function to find and patch reactivate/deactivate buttons on the page
function checkAndPatchButtons() {
    // Use a more direct approach to find buttons
    document.querySelectorAll('button').forEach(button => {
        const text = button.textContent.trim();
        if ((text === 'Reactivate User' || text === 'Deactivate User') && !button.hasAttribute('data-patched')) {
            console.log("Found button via direct search:", text);
            patchButton(button);
        }
    });
}
