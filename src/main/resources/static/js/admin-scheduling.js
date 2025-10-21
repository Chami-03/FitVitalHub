/**
 * Admin Scheduling JavaScript
 * Handles appointment selection and staff assignment functionality
 */

// Global variables
let currentAppointments = [];
let currentStaffMembers = [];
let staffAssignmentModal;
let editingAssignmentId = null;

// Initialize when the document is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Initialize modal if it exists
    const modalElement = document.getElementById('staffAssignmentModal');
    if (modalElement) {
        staffAssignmentModal = new bootstrap.Modal(modalElement);
    }

    // Load appointments for the schedule tab (uses unified appointments API)
    loadAppointments();

    // Load staff members
    loadStaffMembers();

    // Also load the staff assignments table if the tab exists
    loadStaffAssignments();

    // Initialize event listeners
    initializeEventListeners();

    // Expose helper to open by ID from inline script/buttons
    window.openAssignmentModalById = openAssignmentModalById;
});

// Initialize event listeners
function initializeEventListeners() {
    // Appointment selection change event
    const appointmentSelect = document.getElementById('appointmentSelect');
    if (appointmentSelect) {
        appointmentSelect.addEventListener('change', showAppointmentDetails);
    }

    // Staff assignment form submission
    const saveStaffButton = document.getElementById('saveStaffAssignment');
    if (saveStaffButton) {
        saveStaffButton.addEventListener('click', saveStaffAssignment);
    }

    // Refresh staff assignments button
    const refreshButton = document.getElementById('refreshStaffAssignments');
    if (refreshButton) {
        refreshButton.addEventListener('click', function() {
            loadStaffAssignments();
            loadStaffMembers();
        });
    }
}

// Function to load appointments from the API
function loadAppointments() {
    const appointmentSelect = document.getElementById('appointmentSelect');
    const statusMessage = document.getElementById('status-message');

    if (!appointmentSelect) return;

    // Show loading message
    if (statusMessage) {
        statusMessage.innerHTML = `
            <div class="d-flex align-items-center text-primary mb-3">
                <div class="spinner-border spinner-border-sm me-2" role="status">
                    <span class="visually-hidden">Loading...</span>
                </div>
                <span>Loading appointments...</span>
            </div>`;
    }

    // Fetch appointments from API (use AppointmentController unified endpoint)
    fetch('/api/appointments/all')
        .then(response => {
            if (response.ok) {
                return response.json();
            }
            throw new Error('Failed to load appointments');
        })
        .then(appointments => {
            // Store appointments globally
            currentAppointments = appointments;

            // Clear loading message
            if (statusMessage) {
                statusMessage.innerHTML = '';
            }

            // Clear any existing options except the first default one
            while (appointmentSelect.options.length > 1) {
                appointmentSelect.remove(1);
            }

            if (appointments && appointments.length > 0) {
                // Add each appointment to the dropdown
                appointments.forEach(appt => {
                    const option = document.createElement('option');
                    option.value = appt.id;

                    // Format the appointment date for display
                    const apptDate = new Date(appt.appointmentDate);
                    const formattedDate = apptDate.toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                    });

                    // Store appointment data for easy access later
                    option.dataset.patientName = appt.patientName || 'Patient';
                    option.dataset.patientId = appt.patientId || '';
                    option.dataset.doctorName = appt.doctorName || 'Doctor';
                    option.dataset.doctorId = appt.doctorId || '';
                    option.dataset.date = formattedDate;
                    option.dataset.status = appt.status || 'SCHEDULED';

                    // Store staff assignment information if available
                    if (appt.assignedStaffId) {
                        option.dataset.staffId = appt.assignedStaffId;
                        option.dataset.staffName = appt.assignedStaffName || 'Unknown Staff';
                    }

                    // Format the option text to include key information
                    option.textContent = `Patient: ${appt.patientName || 'Unknown'} - Doctor: ${appt.doctorName || 'Unknown'} (${formattedDate})`;

                    appointmentSelect.appendChild(option);
                });
            } else {
                // No appointments found
                const option = document.createElement('option');
                option.value = "";
                option.disabled = true;
                option.textContent = "No appointments available";
                appointmentSelect.appendChild(option);

                if (statusMessage) {
                    statusMessage.innerHTML = '<div class="alert alert-warning">No appointments found in the system.</div>';
                }
            }
        })
        .catch(error => {
            console.error('Error loading appointments:', error);

            if (statusMessage) {
                statusMessage.innerHTML = `
                    <div class="alert alert-danger">
                        <i class="bi bi-exclamation-triangle-fill me-2"></i>
                        Error loading appointments. Please try refreshing the page.
                    </div>`;
            }

            // For development purposes, add some mock data if the API fails
            addMockAppointments(appointmentSelect);
        });
}

// Function to add mock appointments for development/testing
function addMockAppointments(appointmentSelect) {
    const mockAppointments = [
        { id: 1, patientName: "John Doe", doctorName: "Dr. Smith", appointmentDate: new Date().toISOString(), status: "SCHEDULED" },
        { id: 2, patientName: "Jane Smith", doctorName: "Dr. Johnson", appointmentDate: new Date(Date.now() + 86400000).toISOString(), status: "PENDING" },
        { id: 3, patientName: "Robert Brown", doctorName: "Dr. Lee", appointmentDate: new Date(Date.now() + 172800000).toISOString(), status: "SCHEDULED" },
    ];

    // Clear any existing options except the first default one
    while (appointmentSelect.options.length > 1) {
        appointmentSelect.remove(1);
    }

    // Add each mock appointment to the dropdown
    mockAppointments.forEach(appt => {
        const option = document.createElement('option');
        option.value = appt.id;

        // Format the appointment date for display
        const apptDate = new Date(appt.appointmentDate);
        const formattedDate = apptDate.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

        // Store appointment data for easy access later
        option.dataset.patientName = appt.patientName;
        option.dataset.doctorName = appt.doctorName;
        option.dataset.date = formattedDate;
        option.dataset.status = appt.status;

        // Format the option text
        option.textContent = `Patient: ${appt.patientName} - Doctor: ${appt.doctorName} (${formattedDate})`;

        appointmentSelect.appendChild(option);
    });

    // Store mock appointments globally
    currentAppointments = mockAppointments;

    // Also update the staff assignment table if it exists
    updateStaffAssignmentTable(mockAppointments);
}

// Function to load staff members
function loadStaffMembers() {
    const staffSelect = document.getElementById('staffSelect');
    if (!staffSelect) return;

    // Fetch staff members from API (use AppointmentController endpoint)
    fetch('/api/appointments/staff/members')
        .then(response => {
            if (response.ok) {
                return response.json();
            }
            throw new Error('Failed to load staff members');
        })
        .then(staffMembers => {
            // Store staff members globally
            currentStaffMembers = staffMembers;

            // Clear existing options except the first one
            while (staffSelect.options.length > 1) {
                staffSelect.remove(1);
            }

            if (staffMembers && staffMembers.length > 0) {
                // Add each staff member to the dropdown
                staffMembers.forEach(staff => {
                    const option = document.createElement('option');
                    option.value = staff.id;
                    option.textContent = `${staff.fullName} (${staff.role || 'Staff'})`;
                    staffSelect.appendChild(option);
                });
            } else {
                // No staff members found
                const option = document.createElement('option');
                option.value = "";
                option.disabled = true;
                option.textContent = "No staff members available";
                staffSelect.appendChild(option);
            }
        })
        .catch(error => {
            console.error('Error loading staff members:', error);

            // For demo/development: Add mock staff if API fails
            const mockStaff = [
                { id: 1, fullName: 'John Smith', role: 'Nurse' },
                { id: 2, fullName: 'Sarah Johnson', role: 'Assistant' },
                { id: 3, fullName: 'David Lee', role: 'Technician' }
            ];

            // Clear existing options except the first one
            while (staffSelect.options.length > 1) {
                staffSelect.remove(1);
            }

            // Add mock staff to dropdown
            mockStaff.forEach(staff => {
                const option = document.createElement('option');
                option.value = staff.id;
                option.textContent = `${staff.fullName} (${staff.role})`;
                staffSelect.appendChild(option);
            });

            // Store mock staff globally
            currentStaffMembers = mockStaff;
        });
}

// Function to show appointment details when selected
function showAppointmentDetails() {
    const appointmentSelect = document.getElementById('appointmentSelect');
    const detailCard = document.getElementById('appointmentDetailCard');

    if (!appointmentSelect || !detailCard) return;

    if (appointmentSelect.value) {
        // Get the selected option
        const selectedOption = appointmentSelect.options[appointmentSelect.selectedIndex];

        // Display appointment details
        document.getElementById('detailAppointmentId').textContent = appointmentSelect.value;
        document.getElementById('detailPatientName').textContent = selectedOption.dataset.patientName;
        document.getElementById('detailDoctorName').textContent = selectedOption.dataset.doctorName;
        document.getElementById('detailCurrentDate').textContent = selectedOption.dataset.date;

        // Show assigned staff if any
        const assignedStaffElement = document.getElementById('detailAssignedStaff');
        if (assignedStaffElement) {
            assignedStaffElement.textContent = selectedOption.dataset.staffName || 'None';
        }

        // Set badge color based on status
        const statusBadge = document.getElementById('detailStatus');
        if (statusBadge) {
            statusBadge.textContent = selectedOption.dataset.status;
            statusBadge.className = 'badge'; // Reset classes

            // Add appropriate color based on status
            switch (selectedOption.dataset.status) {
                case 'COMPLETED':
                    statusBadge.classList.add('bg-success');
                    break;
                case 'PENDING':
                    statusBadge.classList.add('bg-warning');
                    break;
                case 'CANCELLED':
                    statusBadge.classList.add('bg-danger');
                    break;
                default:
                    statusBadge.classList.add('bg-primary');
            }
        }

        // Show the detail card
        detailCard.style.display = 'block';
    } else {
        // Hide detail card if no appointment is selected
        detailCard.style.display = 'none';
    }
}

// Function to load staff assignments table from API
function loadStaffAssignments() {
    const statusMessage = document.getElementById('status-message');

    if (statusMessage) {
        statusMessage.innerHTML = `
            <div class="d-flex align-items-center text-primary mb-3">
                <div class="spinner-border spinner-border-sm me-2" role="status">
                    <span class="visually-hidden">Loading...</span>
                </div>
                <span>Loading staff assignments...</span>
            </div>`;
    }

    fetch('/api/appointments/staff-assignments')
        .then(response => {
            if (response.ok) {
                return response.json();
            }
            throw new Error('Failed to load staff assignments');
        })
        .then(appointments => {
            currentAppointments = appointments || [];
            if (statusMessage) statusMessage.innerHTML = '';
            updateStaffAssignmentTable(currentAppointments);
        })
        .catch(error => {
            console.error('Error loading staff assignments:', error);
            if (statusMessage) {
                statusMessage.innerHTML = `
                    <div class="alert alert-danger">
                        <i class="bi bi-exclamation-triangle-fill me-2"></i>
                        Error loading staff assignments. Please try refreshing the page.
                    </div>`;
            }
        });
}

// Function to update staff assignment table
function updateStaffAssignmentTable(appointments) {
    const tableBody = document.getElementById('staffAssignmentTableBody');
    const noAssignmentsMessage = document.getElementById('noAssignmentsMessage');

    if (!tableBody) return;

    // Clear existing rows
    tableBody.innerHTML = '';

    if (appointments && appointments.length > 0) {
        if (noAssignmentsMessage) {
            noAssignmentsMessage.classList.add('d-none');
        }

        // Add each appointment to the table
        appointments.forEach(appointment => {
            const row = document.createElement('tr');

            // Format the appointment date
            const apptDate = new Date(appointment.appointmentDate);
            const formattedDate = apptDate.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });

            row.innerHTML = `
                <td>${appointment.id}</td>
                <td>${appointment.patientName || 'Unknown'}</td>
                <td>${appointment.doctorName || 'Unknown'}</td>
                <td>${formattedDate}</td>
                <td>${appointment.assignedStaffName || 'None'}</td>
                <td>
                    <button class="btn btn-sm btn-primary assign-staff" data-appointment-id="${appointment.id}">
                        <i class="bi bi-person-plus-fill"></i> ${appointment.assignedStaffId ? 'Edit' : 'Assign'}
                    </button>
                    ${appointment.assignedStaffId ? `
                    <button class="btn btn-sm btn-danger remove-staff" data-appointment-id="${appointment.id}">
                        <i class="bi bi-person-dash-fill"></i>
                    </button>` : ''}
                </td>
            `;

            tableBody.appendChild(row);
        });

        // Add click handlers for buttons
        document.querySelectorAll('.assign-staff').forEach(button => {
            button.addEventListener('click', openAssignmentModal);
        });

        document.querySelectorAll('.remove-staff').forEach(button => {
            button.addEventListener('click', removeStaffAssignment);
        });
    } else {
        if (noAssignmentsMessage) {
            noAssignmentsMessage.classList.remove('d-none');
        }
    }
}

// Function to open staff assignment modal from a table button event
function openAssignmentModal(event) {
    const appointmentId = event.currentTarget.dataset.appointmentId;
    openAssignmentModalById(appointmentId);
}

// Helper: open modal by appointment id (callable from inline script)
function openAssignmentModalById(appointmentId) {
    const appointment = currentAppointments.find(a => a.id == appointmentId);

    if (!appointment || !staffAssignmentModal) return;

    // Set appointment ID in hidden field
    const assignmentAppointmentIdField = document.getElementById('assignmentAppointmentId');
    if (assignmentAppointmentIdField) {
        assignmentAppointmentIdField.value = appointmentId;
    }

    // Format appointment info for display
    const apptDate = new Date(appointment.appointmentDate);
    const formattedDate = apptDate.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });

    const appointmentInfoField = document.getElementById('appointmentInfo');
    if (appointmentInfoField) {
        appointmentInfoField.value = `Patient: ${appointment.patientName || 'Unknown'} - Doctor: ${appointment.doctorName || 'Unknown'} (${formattedDate})`;
    }

    // If appointment already has staff assigned, pre-select it
    const staffSelectField = document.getElementById('staffSelect');
    const assignmentNotesField = document.getElementById('assignmentNotes');

    if (appointment.assignedStaffId && staffSelectField) {
        staffSelectField.value = appointment.assignedStaffId;

        if (assignmentNotesField) {
            assignmentNotesField.value = appointment.assignmentNotes || '';
        }

        editingAssignmentId = appointmentId;
    } else {
        if (staffSelectField) {
            staffSelectField.selectedIndex = 0;
        }

        if (assignmentNotesField) {
            assignmentNotesField.value = '';
        }

        editingAssignmentId = null;
    }

    // Show the modal
    staffAssignmentModal.show();
}

// Function to save staff assignment
function saveStaffAssignment() {
    const appointmentId = document.getElementById('assignmentAppointmentId').value;
    const staffId = document.getElementById('staffSelect').value;
    const notes = document.getElementById('assignmentNotes').value;
    const statusMessage = document.getElementById('status-message');

    if (!appointmentId || !staffId) {
        if (statusMessage) {
            statusMessage.innerHTML = '<div class="alert alert-danger">Please select a staff member</div>';
        }
        return;
    }

    // Create assignment data
    const assignmentData = {
        staffId: parseInt(staffId),
        notes: notes
    };

    // Show loading message
    if (statusMessage) {
        statusMessage.innerHTML = `
            <div class="d-flex align-items-center text-primary mb-3">
                <div class="spinner-border spinner-border-sm me-2" role="status">
                    <span class="visually-hidden">Loading...</span>
                </div>
                <span>Saving staff assignment...</span>
            </div>`;
    }

    // Determine if this is an update or new assignment
    const method = editingAssignmentId ? 'PUT' : 'POST';
    const endpoint = editingAssignmentId ?
        `/api/appointments/${appointmentId}/update-staff-assignment` :
        `/api/appointments/${appointmentId}/assign-staff`;

    // Send assignment to server
    fetch(endpoint, {
        method: method,
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(assignmentData)
    })
    .then(response => {
        if (response.ok) {
            return response.json();
        }
        throw new Error('Failed to save staff assignment');
    })
    .then(result => {
        // Show success message
        if (statusMessage) {
            statusMessage.innerHTML = `
                <div class="alert alert-success">
                    <i class="bi bi-check-circle-fill me-2"></i>
                    Staff assignment saved successfully!
                </div>`;
        }

        // Hide the modal
        if (staffAssignmentModal) {
            staffAssignmentModal.hide();
        }

        // Reload staff assignment table and appointments to refresh the data
        loadStaffAssignments();
        loadAppointments();

        // Reset editing state
        editingAssignmentId = null;

        // Hide success message after 3 seconds
        if (statusMessage) {
            setTimeout(() => {
                statusMessage.innerHTML = '';
            }, 3000);
        }
    })
    .catch(error => {
        console.error('Error saving staff assignment:', error);

        if (statusMessage) {
            statusMessage.innerHTML = `
                <div class="alert alert-danger">
                    <i class="bi bi-exclamation-triangle-fill me-2"></i>
                    Error saving staff assignment. Please try again.
                </div>`;
        }
    });
}

// Function to remove staff assignment
function removeStaffAssignment(event) {
    const appointmentId = event.currentTarget.dataset.appointmentId;
    const statusMessage = document.getElementById('status-message');

    if (confirm('Are you sure you want to remove this staff assignment?')) {
        // Show loading message
        if (statusMessage) {
            statusMessage.innerHTML = `
                <div class="d-flex align-items-center text-primary mb-3">
                    <div class="spinner-border spinner-border-sm me-2" role="status">
                        <span class="visually-hidden">Loading...</span>
                    </div>
                    <span>Removing staff assignment...</span>
                </div>`;
        }

        // Send remove request
        fetch(`/api/appointments/${appointmentId}/remove-staff-assignment`, {
            method: 'DELETE'
        })
        .then(response => {
            if (response.ok) {
                return response.json();
            }
            throw new Error('Failed to remove staff assignment');
        })
        .then(result => {
            // Show success message
            if (statusMessage) {
                statusMessage.innerHTML = `
                    <div class="alert alert-success">
                        <i class="bi bi-check-circle-fill me-2"></i>
                        Staff assignment removed successfully!
                    </div>`;
            }

            // Reload data
            loadStaffAssignments();
            loadAppointments();

            // Hide success message after 3 seconds
            if (statusMessage) {
                setTimeout(() => {
                    statusMessage.innerHTML = '';
                }, 3000);
            }
        })
        .catch(error => {
            console.error('Error removing staff assignment:', error);

            if (statusMessage) {
                statusMessage.innerHTML = `
                    <div class="alert alert-danger">
                        <i class="bi bi-exclamation-triangle-fill me-2"></i>
                        Error removing staff assignment. Please try again.
                    </div>`;
            }
        });
    }
}
