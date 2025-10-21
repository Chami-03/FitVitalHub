/**
 * Staff Scheduling JavaScript
 * Manages staff task assignments and scheduling
 */

document.addEventListener('DOMContentLoaded', function() {
    // Initialize the page
    loadStaffMembers();
    loadTasks();

    // Set up event listeners
    document.getElementById('createTaskForm').addEventListener('submit', createTask);
    document.getElementById('saveTaskChanges').addEventListener('click', updateTask);
    document.getElementById('refreshTasksBtn').addEventListener('click', loadTasks);
    document.getElementById('confirmDelete').addEventListener('click', deleteTask);

    // Filter buttons
    document.getElementById('filterAllBtn').addEventListener('click', () => filterTasks('ALL'));
    document.getElementById('filterPendingBtn').addEventListener('click', () => filterTasks('PENDING'));
    document.getElementById('filterInProgressBtn').addEventListener('click', () => filterTasks('IN_PROGRESS'));
    document.getElementById('filterCompletedBtn').addEventListener('click', () => filterTasks('COMPLETED'));

    // Edit task button in view modal
    document.getElementById('editTaskBtn').addEventListener('click', function() {
        const taskId = this.getAttribute('data-task-id');
        $('#viewTaskModal').modal('hide');
        openEditModal(taskId);
    });
});

// Load staff members for dropdowns
function loadStaffMembers() {
    // Show loading message
    const staffSelect = document.getElementById('staffSelect');
    const editStaffSelect = document.getElementById('editStaffSelect');

    staffSelect.innerHTML = '<option value="" disabled selected>Loading staff members...</option>';
    editStaffSelect.innerHTML = '<option value="" disabled selected>Loading staff members...</option>';

    console.log("Attempting to fetch staff members from API...");

    // Fetch staff members from API
    fetch('/api/users/staff')
        .then(response => {
            console.log("API Response Status:", response.status);
            if (!response.ok) {
                throw new Error(`Failed to load staff members (Status: ${response.status})`);
            }
            return response.json();
        })
        .then(staffMembers => {
            console.log("Staff members loaded:", staffMembers);

            // Clear loading message
            staffSelect.innerHTML = '<option value="" disabled selected>Choose a staff member...</option>';
            editStaffSelect.innerHTML = '<option value="" disabled selected>Choose a staff member...</option>';

            // Check if we have staff members
            if (!staffMembers || staffMembers.length === 0) {
                console.warn("No staff members found in response");
                staffSelect.innerHTML = '<option value="" disabled selected>No staff members available</option>';
                editStaffSelect.innerHTML = '<option value="" disabled selected>No staff members available</option>';
                showStatusMessage('No staff members found in the system.', 'warning');
                return;
            }

            // Add staff members to dropdowns
            staffMembers.forEach(staff => {
                const option = document.createElement('option');
                option.value = staff.id;
                option.textContent = staff.full_name || staff.email;

                // Clone the option for both dropdowns
                staffSelect.appendChild(option);
                editStaffSelect.appendChild(option.cloneNode(true));
            });
        })
        .catch(error => {
            console.error('Error loading staff members:', error);
            showStatusMessage('Error loading staff members. Please try again.', 'danger');

            // Reset dropdowns with error message
            staffSelect.innerHTML = '<option value="" disabled selected>Error loading staff members</option>';
            editStaffSelect.innerHTML = '<option value="" disabled selected>Error loading staff members</option>';
        });
}

// Load tasks with optional filter
function loadTasks(filter = 'ALL') {
    // Show loading indicator
    const tasksTableBody = document.getElementById('tasksTableBody');
    tasksTableBody.innerHTML = `
        <tr>
            <td colspan="6" class="text-center">
                <div class="loading-spinner d-inline-block"></div>
                <span class="ms-2">Loading tasks...</span>
            </td>
        </tr>
    `;

    // Set active filter button
    document.querySelectorAll('#filterAllBtn, #filterPendingBtn, #filterInProgressBtn, #filterCompletedBtn')
        .forEach(btn => btn.classList.remove('active'));

    // Determine which button to set as active
    let activeFilterId = 'filterAllBtn';
    switch(filter) {
        case 'PENDING': activeFilterId = 'filterPendingBtn'; break;
        case 'IN_PROGRESS': activeFilterId = 'filterInProgressBtn'; break;
        case 'COMPLETED': activeFilterId = 'filterCompletedBtn'; break;
    }
    document.getElementById(activeFilterId).classList.add('active');

    // Build API URL with filter if not ALL
    let url = '/api/staff-tasks';
    if (filter !== 'ALL') {
        url += `?status=${filter}`;
    }

    // Fetch tasks from API
    fetch(url)
        .then(response => {
            if (!response.ok) {
                throw new Error('Failed to load tasks');
            }
            return response.json();
        })
        .then(tasks => {
            // Clear table
            tasksTableBody.innerHTML = '';

            // Show message if no tasks
            if (tasks.length === 0) {
                document.getElementById('noTasksMessage').classList.remove('d-none');
                tasksTableBody.innerHTML = `
                    <tr>
                        <td colspan="6" class="text-center text-muted">
                            No tasks found${filter !== 'ALL' ? ' with the selected filter' : ''}.
                        </td>
                    </tr>
                `;
                return;
            }

            // Hide no tasks message
            document.getElementById('noTasksMessage').classList.add('d-none');

            // Add tasks to table
            tasks.forEach(task => {
                const row = document.createElement('tr');

                // Format dates
                const startDate = new Date(task.start_date).toLocaleString();
                const endDate = new Date(task.end_date).toLocaleString();
                const period = `${startDate} - ${endDate}`;

                // Status badge class
                let statusBadgeClass = 'bg-secondary';
                switch(task.status) {
                    case 'PENDING': statusBadgeClass = 'bg-warning'; break;
                    case 'IN_PROGRESS': statusBadgeClass = 'bg-info'; break;
                    case 'COMPLETED': statusBadgeClass = 'bg-success'; break;
                    case 'CANCELLED': statusBadgeClass = 'bg-danger'; break;
                }

                row.innerHTML = `
                    <td>${task.id}</td>
                    <td class="task-item">${task.task_name}</td>
                    <td>${task.staff_name}</td>
                    <td>${period}</td>
                    <td><span class="badge ${statusBadgeClass}">${task.status}</span></td>
                    <td>
                        <div class="btn-group btn-group-sm">
                            <button class="btn btn-outline-info view-task-btn" data-task-id="${task.id}">
                                <i class="bi bi-eye"></i>
                            </button>
                            <button class="btn btn-outline-primary edit-task-btn" data-task-id="${task.id}">
                                <i class="bi bi-pencil"></i>
                            </button>
                            <button class="btn btn-outline-danger delete-task-btn" data-task-id="${task.id}">
                                <i class="bi bi-trash"></i>
                            </button>
                        </div>
                    </td>
                `;

                // Add event listeners for buttons
                tasksTableBody.appendChild(row);

                // View button
                row.querySelector('.view-task-btn').addEventListener('click', function() {
                    viewTaskDetails(task.id);
                });

                // Edit button
                row.querySelector('.edit-task-btn').addEventListener('click', function() {
                    openEditModal(task.id);
                });

                // Delete button
                row.querySelector('.delete-task-btn').addEventListener('click', function() {
                    openDeleteConfirmation(task.id);
                });
            });
        })
        .catch(error => {
            console.error('Error loading tasks:', error);
            tasksTableBody.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center text-danger">
                        <i class="bi bi-exclamation-triangle me-2"></i>
                        Error loading tasks. Please try again.
                    </td>
                </tr>
            `;
            showStatusMessage('Error loading tasks. Please try again.', 'danger');
        });
}

// Filter tasks based on status
function filterTasks(filter) {
    loadTasks(filter);
}

// Create new task
function createTask(event) {
    event.preventDefault();

    // Get form data
    const staffId = document.getElementById('staffSelect').value;
    const taskNameSelect = document.getElementById('taskName');
    const taskName = taskNameSelect.options[taskNameSelect.selectedIndex].value;
    const taskDescription = document.getElementById('taskDescription').value;
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;
    const notes = document.getElementById('taskNotes').value;

    console.log("Creating task with data:", {
        staffId, taskName, taskDescription,
        startDate, endDate, notes
    });

    // Validate form
    if (!staffId || !taskName || !startDate || !endDate) {
        showStatusMessage('Please fill in all required fields.', 'warning');
        return;
    }

    // Create task object - match the naming convention expected by the backend
    const taskData = {
        staffId: parseInt(staffId, 10),
        taskName: taskName,
        taskDescription: taskDescription,
        startDate: startDate,
        endDate: endDate,
        notes: notes,
        status: "PENDING"
    };

    console.log("Sending task data:", JSON.stringify(taskData));

    // Send to API
    fetch('/api/staff-tasks', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(taskData)
    })
    .then(response => {
        console.log("API Response Status:", response.status);
        if (!response.ok) {
            return response.text().then(text => {
                throw new Error(`Failed to create task: ${text}`);
            });
        }
        return response.json();
    })
    .then(data => {
        console.log("Task created successfully:", data);
        // Reset form
        document.getElementById('createTaskForm').reset();

        // Reset dropdowns
        initTaskTemplateDropdown();
        initTaskNameDropdown();

        // Show success message
        showStatusMessage('Task created successfully!', 'success');

        // Switch to tasks tab and reload tasks
        document.getElementById('tasks-tab').click();
        loadTasks();
    })
    .catch(error => {
        console.error('Error creating task:', error);
        showStatusMessage('Error creating task. Please try again: ' + error.message, 'danger');
    });
}

// Open edit modal and populate with task data
function openEditModal(taskId) {
    // Show loading spinner
    const modal = document.getElementById('editTaskModal');
    modal.querySelector('.modal-body').innerHTML = `
        <div class="text-center">
            <div class="loading-spinner d-inline-block"></div>
            <p class="mt-2">Loading task details...</p>
        </div>
    `;

    // Show modal
    const editModal = new bootstrap.Modal(modal);
    editModal.show();

    // Fetch task details
    fetch(`/api/staff-tasks/${taskId}`)
        .then(response => {
            if (!response.ok) {
                throw new Error('Failed to load task details');
            }
            return response.json();
        })
        .then(task => {
            // Restore form
            modal.querySelector('.modal-body').innerHTML = `
                <form id="editTaskForm">
                    <input type="hidden" id="editTaskId" value="${task.id}">
                    <div class="mb-3">
                        <label for="editStaffSelect" class="form-label">Assigned Staff</label>
                        <select class="form-select" id="editStaffSelect" required>
                            <option value="" selected disabled>Choose a staff member...</option>
                        </select>
                    </div>
                    <div class="mb-3">
                        <label for="editTaskName" class="form-label">Task Name</label>
                        <input type="text" class="form-control" id="editTaskName" value="${task.task_name}" required>
                    </div>
                    <div class="mb-3">
                        <label for="editTaskDescription" class="form-label">Task Description</label>
                        <textarea class="form-control" id="editTaskDescription" rows="3">${task.task_description || ''}</textarea>
                    </div>
                    <div class="row">
                        <div class="col-md-6 mb-3">
                            <label for="editStartDate" class="form-label">Start Date</label>
                            <input type="datetime-local" class="form-control" id="editStartDate" value="${task.start_date.slice(0, 16)}" required>
                        </div>
                        <div class="col-md-6 mb-3">
                            <label for="editEndDate" class="form-label">End Date</label>
                            <input type="datetime-local" class="form-control" id="editEndDate" value="${task.end_date.slice(0, 16)}" required>
                        </div>
                    </div>
                    <div class="mb-3">
                        <label for="editStatus" class="form-label">Status</label>
                        <select class="form-select" id="editStatus" required>
                            <option value="PENDING" ${task.status === 'PENDING' ? 'selected' : ''}>Pending</option>
                            <option value="IN_PROGRESS" ${task.status === 'IN_PROGRESS' ? 'selected' : ''}>In Progress</option>
                            <option value="COMPLETED" ${task.status === 'COMPLETED' ? 'selected' : ''}>Completed</option>
                            <option value="CANCELLED" ${task.status === 'CANCELLED' ? 'selected' : ''}>Cancelled</option>
                        </select>
                    </div>
                    <div class="mb-3">
                        <label for="editTaskNotes" class="form-label">Notes</label>
                        <textarea class="form-control" id="editTaskNotes" rows="2">${task.notes || ''}</textarea>
                    </div>
                </form>
            `;

            // Load staff members in dropdown
            loadStaffMembers();

            // Set staff selection after loading
            setTimeout(() => {
                const editStaffSelect = document.getElementById('editStaffSelect');
                const options = Array.from(editStaffSelect.options);
                const option = options.find(o => o.value === String(task.staff_id));
                if (option) {
                    option.selected = true;
                }
            }, 500);
        })
        .catch(error => {
            console.error('Error loading task details:', error);
            modal.querySelector('.modal-body').innerHTML = `
                <div class="alert alert-danger">
                    <i class="bi bi-exclamation-triangle me-2"></i>
                    Error loading task details. Please try again.
                </div>
            `;
        });
}

// Update existing task
function updateTask() {
    const taskId = document.getElementById('editTaskId').value;

    // Get form data
    const staffId = document.getElementById('editStaffSelect').value;
    const taskName = document.getElementById('editTaskName').value;
    const taskDescription = document.getElementById('editTaskDescription').value;
    const startDate = document.getElementById('editStartDate').value;
    const endDate = document.getElementById('editEndDate').value;
    const status = document.getElementById('editStatus').value;
    const notes = document.getElementById('editTaskNotes').value;

    console.log("Updating task with data:", {
        taskId, staffId, taskName, taskDescription,
        startDate, endDate, status, notes
    });

    // Validate form
    if (!staffId || !taskName || !startDate || !endDate || !status) {
        showStatusMessage('Please fill in all required fields in the edit form.', 'warning');
        return;
    }

    // Create task object - match the naming convention expected by the backend
    const taskData = {
        id: parseInt(taskId, 10),
        staffId: parseInt(staffId, 10),
        taskName: taskName,
        taskDescription: taskDescription,
        startDate: startDate,
        endDate: endDate,
        status: status,
        notes: notes
    };

    console.log("Sending task update data:", JSON.stringify(taskData));

    // Send to API
    fetch(`/api/staff-tasks/${taskId}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(taskData)
    })
    .then(response => {
        console.log("API Response Status:", response.status);
        if (!response.ok) {
            return response.text().then(text => {
                throw new Error(`Failed to update task: ${text}`);
            });
        }
        return response.json();
    })
    .then(data => {
        console.log("Task updated successfully:", data);

        // Hide modal
        const editModal = bootstrap.Modal.getInstance(document.getElementById('editTaskModal'));
        editModal.hide();

        // Show success message
        showStatusMessage('Task updated successfully!', 'success');

        // Reload tasks
        loadTasks();
    })
    .catch(error => {
        console.error('Error updating task:', error);
        showStatusMessage('Error updating task. Please try again: ' + error.message, 'danger');
    });
}

// View task details
function viewTaskDetails(taskId) {
    // Fetch task details
    fetch(`/api/staff-tasks/${taskId}`)
        .then(response => {
            if (!response.ok) {
                throw new Error('Failed to load task details');
            }
            return response.json();
        })
        .then(task => {
            // Populate view modal
            document.getElementById('viewTaskName').textContent = task.task_name;
            document.getElementById('viewStaffName').textContent = task.staff_name;
            document.getElementById('viewStatus').textContent = task.status;

            // Format dates
            const startDate = new Date(task.start_date).toLocaleString();
            const endDate = new Date(task.end_date).toLocaleString();
            document.getElementById('viewPeriod').textContent = `${startDate} to ${endDate}`;

            // Description and notes
            document.getElementById('viewDescription').textContent = task.task_description || 'No description provided.';
            document.getElementById('viewNotes').textContent = task.notes || 'No additional notes.';

            // Set task ID for edit button
            document.getElementById('editTaskBtn').setAttribute('data-task-id', taskId);

            // Show modal
            const viewModal = new bootstrap.Modal(document.getElementById('viewTaskModal'));
            viewModal.show();
        })
        .catch(error => {
            console.error('Error loading task details:', error);
            showStatusMessage('Error loading task details. Please try again.', 'danger');
        });
}

// Open delete confirmation modal
function openDeleteConfirmation(taskId) {
    document.getElementById('confirmDelete').setAttribute('data-task-id', taskId);
    const deleteModal = new bootstrap.Modal(document.getElementById('deleteConfirmModal'));
    deleteModal.show();
}

// Delete task
function deleteTask() {
    const taskId = document.getElementById('confirmDelete').getAttribute('data-task-id');

    // Send delete request to API
    fetch(`/api/staff-tasks/${taskId}`, {
        method: 'DELETE'
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Failed to delete task');
        }

        // Hide modal
        const deleteModal = bootstrap.Modal.getInstance(document.getElementById('deleteConfirmModal'));
        deleteModal.hide();

        // Show success message
        showStatusMessage('Task deleted successfully!', 'success');

        // Reload tasks
        loadTasks();
    })
    .catch(error => {
        console.error('Error deleting task:', error);
        showStatusMessage('Error deleting task. Please try again.', 'danger');
    });
}

// Show status message
function showStatusMessage(message, type = 'info') {
    const statusElement = document.getElementById('status-message');
    statusElement.innerHTML = `
        <div class="alert alert-${type} alert-dismissible fade show" role="alert">
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>
    `;

    // Auto-dismiss after 5 seconds
    setTimeout(() => {
        const alertElement = statusElement.querySelector('.alert');
        if (alertElement) {
            const bsAlert = new bootstrap.Alert(alertElement);
            bsAlert.close();
        }
    }, 5000);
}
