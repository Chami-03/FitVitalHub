/**
 * FitVitalHub User Management JavaScript
 * Handles all user CRUD operations
 */

// API URLs
const API_BASE_URL = '/api/users';

// Variable to store users
let users = [];

// Load users when page loads
document.addEventListener('DOMContentLoaded', function() {
    loadUsers();

    // Add event listeners for form submissions to prevent default behavior
    document.getElementById('addUserForm').addEventListener('submit', function(e) {
        e.preventDefault();
        addUser();
    });

    document.getElementById('editUserForm').addEventListener('submit', function(e) {
        e.preventDefault();
        updateUser();
    });

    // Add a global event listener to capture clicks on any modal button
    document.addEventListener('click', function(e) {
        // Check if the clicked element is a button within the deleteUserModal
        if (e.target && e.target.matches('#deleteUserModal button:not([data-bs-dismiss="modal"])')) {
            console.log('Modal button clicked:', e.target.textContent);
            // If the button contains text "Reactivate" or "Deactivate", trigger deleteUser function
            if (e.target.textContent.includes('Reactivate') || e.target.textContent.includes('Deactivate')) {
                console.log('Action button detected, executing deleteUser()');
                deleteUser();
            }
        }
    });
});

// Load users from API
function loadUsers() {
    // Show loading indicator
    document.getElementById('loadingIndicator').classList.remove('d-none');

    fetch(API_BASE_URL)
        .then(response => {
            if (!response.ok) {
                throw new Error(`Failed to fetch users: ${response.status} ${response.statusText}`);
            }
            return response.json();
        })
        .then(data => {
            console.log('Users loaded:', data);
            users = data;
            displayUsers(users);
        })
        .catch(error => {
            console.error('Error loading users:', error);
            showAlert('error', 'Failed to load users: ' + error.message);
        })
        .finally(() => {
            // Hide loading indicator
            document.getElementById('loadingIndicator').classList.add('d-none');
        });
}

// Display users in the table
function displayUsers(usersToDisplay) {
    const tableBody = document.getElementById('usersTableBody');
    tableBody.innerHTML = '';

    if (!Array.isArray(usersToDisplay) || usersToDisplay.length === 0) {
        document.getElementById('noUsersMessage').classList.remove('d-none');
        document.getElementById('userTable').classList.add('d-none');
        return;
    }

    document.getElementById('noUsersMessage').classList.add('d-none');
    document.getElementById('userTable').classList.remove('d-none');

    usersToDisplay.forEach(user => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${user.id}</td>
            <td>${user.fullName || 'N/A'}</td>
            <td>${user.email}</td>
            <td><span class="badge bg-${getRoleBadgeColor(user.role)}">${user.role}</span></td>
            <td>
                <span class="badge bg-${user.isActive ? 'success' : 'danger'}">
                    ${user.isActive ? 'Active' : 'Inactive'}
                </span>
            </td>
            <td>${formatDate(user.createdAt)}</td>
            <td class="action-buttons">
                <button class="btn btn-sm btn-primary" onclick="openEditModal(${user.id})" title="Edit User">
                    <i class="bi bi-pencil"></i> Edit
                </button>
                <button class="btn btn-sm btn-${user.isActive ? 'danger' : 'success'}" 
                        onclick="openDeleteModal(${user.id}, ${user.isActive ? 'true' : 'false'})" 
                        title="${user.isActive ? 'Deactivate User' : 'Reactivate User'}">
                    <i class="bi bi-${user.isActive ? 'person-x' : 'person-check'}"></i> 
                    ${user.isActive ? 'Deactivate' : 'Reactivate'}
                </button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

// Format date from ISO string to readable format
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString();
}

// Get appropriate badge color for role
function getRoleBadgeColor(role) {
    switch(role) {
        case 'ADMIN': return 'danger';
        case 'DOCTOR': return 'success';
        case 'DIETITIAN': return 'info';
        case 'PATIENT': return 'primary';
        case 'STAFF': return 'warning';
        default: return 'secondary';
    }
}

// Filter users based on search and role
function filterUsers() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const roleFilter = document.getElementById('roleFilter').value;

    const filteredUsers = users.filter(user => {
        const fullName = user.fullName || '';
        const matchesSearch = fullName.toLowerCase().includes(searchTerm) ||
                             user.email.toLowerCase().includes(searchTerm);
        const matchesRole = roleFilter === '' || user.role === roleFilter;

        return matchesSearch && matchesRole;
    });

    displayUsers(filteredUsers);
}

// Add user
function addUser() {
    const fullName = document.getElementById('fullName').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const role = document.getElementById('role').value;

    if (!fullName || !email || !password || !role) {
        showAlert('error', 'Please fill all required fields');
        return;
    }

    // Show loading state
    const addButton = document.querySelector('#addUserModal .btn-primary');
    const originalButtonText = addButton.innerHTML;
    addButton.disabled = true;
    addButton.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Adding...';

    const newUser = {
        fullName,
        email,
        password,
        role,
        isActive: true
    };

    console.log('Adding new user:', newUser);

    // Call API to create user
    fetch(API_BASE_URL + '/register', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(newUser)
    })
    .then(response => {
        console.log('Register response status:', response.status);
        if (!response.ok) {
            return response.json().then(err => {
                throw new Error(err.error || 'Failed to create user. Status: ' + response.status);
            });
        }
        return response.json();
    })
    .then(data => {
        console.log('User created successfully:', data);
        showAlert('success', 'User created successfully');
        loadUsers(); // Reload users

        // Close modal and reset form
        const modal = bootstrap.Modal.getInstance(document.getElementById('addUserModal'));
        modal.hide();
        document.getElementById('addUserForm').reset();
    })
    .catch(error => {
        console.error('Error adding user:', error);
        showAlert('error', error.message);
    })
    .finally(() => {
        // Reset button state
        addButton.disabled = false;
        addButton.innerHTML = originalButtonText;
    });
}

// Open edit modal and populate with user data
function openEditModal(userId) {
    console.log('Opening edit modal for user ID:', userId);
    const user = users.find(u => u.id === userId);
    if (user) {
        console.log('Found user to edit:', user);
        document.getElementById('editUserId').value = user.id;
        document.getElementById('editFullName').value = user.fullName || '';
        document.getElementById('editEmail').value = user.email;
        document.getElementById('editRole').value = user.role;

        const modal = new bootstrap.Modal(document.getElementById('editUserModal'));
        modal.show();
    } else {
        console.error('User not found for ID:', userId);
        showAlert('error', 'User not found');
    }
}

// Update user
function updateUser() {
    const id = parseInt(document.getElementById('editUserId').value);
    const fullName = document.getElementById('editFullName').value.trim();
    const email = document.getElementById('editEmail').value.trim();
    const role = document.getElementById('editRole').value;

    if (!fullName || !email || !role) {
        showAlert('error', 'Please fill all required fields');
        return;
    }

    // Show loading state
    const updateButton = document.querySelector('#editUserModal .btn-primary');
    const originalButtonText = updateButton.innerHTML;
    updateButton.disabled = true;
    updateButton.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Saving...';

    // Get the existing user to preserve fields not in the form
    const existingUser = users.find(u => u.id === id);
    if (!existingUser) {
        showAlert('error', 'User not found');
        updateButton.disabled = false;
        updateButton.innerHTML = originalButtonText;
        return;
    }

    const updatedUser = {
        ...existingUser,
        id,
        fullName,
        email,
        role
    };

    console.log('Updating user:', updatedUser);

    // Call API to update user
    fetch(`${API_BASE_URL}/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatedUser)
    })
    .then(response => {
        console.log('Update response status:', response.status);
        if (!response.ok) {
            return response.json().then(err => {
                throw new Error(err.error || 'Failed to update user. Status: ' + response.status);
            });
        }
        return response.json();
    })
    .then(data => {
        console.log('User updated successfully:', data);
        showAlert('success', 'User updated successfully');
        loadUsers(); // Reload users

        // Close modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('editUserModal'));
        modal.hide();
    })
    .catch(error => {
        console.error('Error updating user:', error);
        showAlert('error', error.message);
    })
    .finally(() => {
        // Reset button state
        updateButton.disabled = false;
        updateButton.innerHTML = originalButtonText;
    });
}

// Open delete/reactivate confirmation modal
function openDeleteModal(userId, isActive) {
    console.log('Opening delete/reactivate modal for user ID:', userId, 'Active status:', isActive);
    document.getElementById('deleteUserId').value = userId;
    document.getElementById('userIsActive').value = isActive;

    // Update modal content based on whether we're deleting or reactivating
    const title = document.getElementById('deleteUserModalLabel');
    const body = document.getElementById('deleteModalBody');
    const confirmButton = document.getElementById('confirmActionButton');

    // Convert isActive to boolean if it's a string
    const isActiveBoolean = isActive === 'true' || isActive === true;

    const modalFooter = document.querySelector('#deleteUserModal .modal-footer');

    // Clear any existing buttons except the cancel button
    const cancelButton = modalFooter.querySelector('button[data-bs-dismiss="modal"]');
    modalFooter.innerHTML = '';
    modalFooter.appendChild(cancelButton);

    if (isActiveBoolean) {
        title.textContent = 'Confirm Deactivate';
        body.innerHTML = '<p>Are you sure you want to deactivate this user? They will no longer be able to access the system.</p>';

        // Create the deactivate button
        const deactivateButton = document.createElement('button');
        deactivateButton.type = 'button';
        deactivateButton.className = 'btn btn-danger';
        deactivateButton.id = 'confirmActionButton';
        deactivateButton.textContent = 'Deactivate User';
        deactivateButton.onclick = function() { deleteUser(); };

        // Add button to footer
        modalFooter.appendChild(deactivateButton);
    } else {
        title.textContent = 'Confirm Reactivate';
        body.innerHTML = '<p>Are you sure you want to reactivate this user? This will restore their access to the system.</p>';

        // Create the reactivate button
        const reactivateButton = document.createElement('button');
        reactivateButton.type = 'button';
        reactivateButton.className = 'btn btn-success';
        reactivateButton.id = 'confirmActionButton';
        reactivateButton.textContent = 'Reactivate User';
        reactivateButton.onclick = function() { deleteUser(); };

        // Add button to footer
        modalFooter.appendChild(reactivateButton);
    }

    const modal = new bootstrap.Modal(document.getElementById('deleteUserModal'));
    modal.show();
}

// Delete or reactivate user
function deleteUser() {
    const id = parseInt(document.getElementById('deleteUserId').value);
    const isActive = document.getElementById('userIsActive').value === 'true' || document.getElementById('userIsActive').value === true;

    // Show loading state
    const actionButton = document.getElementById('confirmActionButton');
    const originalButtonText = actionButton.innerHTML;
    actionButton.disabled = true;
    actionButton.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Processing...';

    console.log('Processing user ID:', id, 'Active status:', isActive, 'Will', isActive ? 'deactivate' : 'reactivate');

    const endpoint = isActive ?
        `${API_BASE_URL}/${id}` : // Deactivate
        `${API_BASE_URL}/${id}/reactivate`; // Reactivate

    // Debug info
    console.log('Sending request to endpoint:', endpoint, 'with method:', isActive ? 'DELETE' : 'POST');

    // Configure fetch options with proper JSON body
    const fetchOptions = {
        method: isActive ? 'DELETE' : 'POST',
        headers: {
            'Content-Type': 'application/json',
        }
    };

    // Add empty JSON body for POST requests to ensure proper content-type handling
    if (!isActive) {
        fetchOptions.body = JSON.stringify({});
    }

    // Call API to deactivate or reactivate user
    fetch(endpoint, fetchOptions)
    .then(response => {
        console.log('Action response status:', response.status, 'Status Text:', response.statusText);

        // Check if response is ok
        if (!response.ok) {
            // First try to get JSON error response
            if (response.headers.get('content-type')?.includes('application/json')) {
                return response.json().then(err => {
                    throw new Error(err.error || 'Failed to ' + (isActive ? 'deactivate' : 'reactivate') + ' user. Status: ' + response.status);
                });
            }
            // If not JSON, just throw generic error
            throw new Error('Failed to ' + (isActive ? 'deactivate' : 'reactivate') + ' user. Status: ' + response.status);
        }

        // Try to parse response as JSON, but fall back gracefully if it's empty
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
        console.log('User ' + (isActive ? 'deactivated' : 'reactivated') + ' successfully:', data);
        showAlert('success', (isActive ? 'User deactivated' : 'User reactivated') + ' successfully');

        // Reload users list to show updated status
        loadUsers();

        // Close modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('deleteUserModal'));
        modal.hide();
    })
    .catch(error => {
        console.error('Error performing action:', error);
        showAlert('error', error.message);
    })
    .finally(() => {
        // Reset button state
        actionButton.disabled = false;
        actionButton.innerHTML = originalButtonText;
    });
}

// Display alert message
function showAlert(type, message) {
    console.log(`Alert (${type}):`, message);

    // Create alert element
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type === 'error' ? 'danger' : 'success'} alert-dismissible fade show`;
    alertDiv.role = 'alert';
    alertDiv.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    `;

    // Insert at the top of the content area
    const content = document.querySelector('.content');
    content.insertBefore(alertDiv, content.firstChild);

    // Auto dismiss after 5 seconds
    setTimeout(() => {
        alertDiv.classList.remove('show');
        setTimeout(() => alertDiv.remove(), 300);
    }, 5000);
}
