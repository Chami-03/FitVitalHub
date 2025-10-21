// Load upcoming appointments for the patient dashboard
function loadUpcomingAppointments(patientId) {
    const appointmentsContainer = document.getElementById('upcomingAppointments');

    fetch(`/api/appointments/patient/${patientId}/upcoming`)
        .then(response => {
            if (response.ok) {
                return response.json();
            }
            throw new Error('Failed to load upcoming appointments');
        })
        .then(appointments => {
            if (appointments && appointments.length > 0) {
                let html = '';

                appointments.forEach(appointment => {
                    const appointmentDate = new Date(appointment.appointmentDate);
                    const formattedDate = appointmentDate.toLocaleDateString('en-US', {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                    });

                    // Determine status badge class
                    let statusBadgeClass = 'bg-primary';
                    if (appointment.hasConflict) {
                        statusBadgeClass = appointment.conflictStatus === 'PENDING' ? 'bg-warning' : 'bg-info';
                    }

                    // Create appointment card
                    html += `
                    <div class="col-md-6 col-xl-4 mb-4">
                        <div class="card h-100 ${appointment.hasConflict ? 'border-warning' : ''}">
                            <div class="card-header d-flex justify-content-between align-items-center">
                                <h6 class="mb-0">Appointment with Dr. ${appointment.doctor.fullName}</h6>
                                <span class="badge ${statusBadgeClass}">${appointment.status}</span>
                            </div>
                            <div class="card-body">
                                <p><i class="bi bi-calendar-date"></i> <strong>Date:</strong> ${formattedDate}</p>
                                <p><i class="bi bi-card-text"></i> <strong>Type:</strong> ${appointment.appointmentType || 'General Checkup'}</p>
                                ${appointment.notes ? `<p><i class="bi bi-journal"></i> <strong>Notes:</strong> ${appointment.notes}</p>` : ''}
                                
                                ${appointment.hasConflict ? 
                                `<div class="alert alert-warning mt-2 mb-2">
                                    <small><strong>Conflict reported:</strong> ${appointment.conflictDescription}</small>
                                    ${appointment.conflictStatus === 'RESOLVED' ? 
                                    `<br><small><strong>Resolution:</strong> ${appointment.conflictResolution}</small>` : ''}
                                </div>` : ''}
                            </div>
                            <div class="card-footer bg-transparent">
                                ${!appointment.hasConflict ? 
                                `<button class="btn btn-sm btn-outline-warning me-2 report-conflict" data-appointment-id="${appointment.id}">
                                    <i class="bi bi-exclamation-triangle"></i> Report Issue
                                </button>` : ''}
                                <button class="btn btn-sm btn-outline-secondary">
                                    <i class="bi bi-calendar"></i> Reschedule
                                </button>
                            </div>
                        </div>
                    </div>
                    `;
                });

                appointmentsContainer.innerHTML = html;

                // Add event listeners to the report conflict buttons
                document.querySelectorAll('.report-conflict').forEach(button => {
                    button.addEventListener('click', function() {
                        const appointmentId = this.getAttribute('data-appointment-id');
                        document.getElementById('conflictAppointmentId').value = appointmentId;

                        // Reset and show the conflict modal
                        document.getElementById('conflictForm').reset();
                        document.getElementById('conflictAlert').classList.add('d-none');
                        const modal = new bootstrap.Modal(document.getElementById('conflictModal'));
                        modal.show();
                    });
                });

            } else {
                appointmentsContainer.innerHTML = `
                <div class="col-12">
                    <div class="text-center py-4">
                        <i class="bi bi-calendar-x fs-1 text-muted"></i>
                        <p class="mt-3">No upcoming appointments found.</p>
                        <a href="/book.html" class="btn btn-primary mt-2">
                            <i class="bi bi-plus-circle me-2"></i>Book a New Appointment
                        </a>
                    </div>
                </div>`;
            }
        })
        .catch(error => {
            console.error('Error loading appointments:', error);
            appointmentsContainer.innerHTML = `
            <div class="col-12">
                <div class="alert alert-danger">
                    <i class="bi bi-exclamation-triangle-fill me-2"></i>
                    Error loading appointments. Please try refreshing the page.
                </div>
            </div>`;
        });
}

// Submit appointment conflict
function submitAppointmentConflict(appointmentId, description) {
    const alertBox = document.getElementById('conflictAlert');
    alertBox.classList.add('d-none');

    fetch(`/api/appointments/${appointmentId}/conflict`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            description: description
        })
    })
    .then(response => {
        if (response.ok) {
            return response.json();
        }
        throw new Error('Failed to submit conflict');
    })
    .then(data => {
        // Show success message
        alertBox.textContent = 'Your issue has been reported successfully. An administrator will review it shortly.';
        alertBox.classList.remove('d-none', 'alert-danger');
        alertBox.classList.add('alert-success');

        // Close the modal after a delay and refresh appointments
        setTimeout(() => {
            const modal = bootstrap.Modal.getInstance(document.getElementById('conflictModal'));
            modal.hide();

            // Refresh the appointments list
            if (currentUserId) {
                loadUpcomingAppointments(currentUserId);
            }
        }, 2000);
    })
    .catch(error => {
        console.error('Error submitting conflict:', error);

        // Show error message
        alertBox.textContent = 'An error occurred while reporting the issue. Please try again.';
        alertBox.classList.remove('d-none', 'alert-success');
        alertBox.classList.add('alert-danger');
    });
}

