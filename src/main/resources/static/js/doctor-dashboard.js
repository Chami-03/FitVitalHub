// Load upcoming appointments for the doctor dashboard
function loadDoctorAppointments(doctorId) {
    const appointmentsContainer = document.getElementById('doctorAppointments');

    fetch(`/api/appointments/doctor/${doctorId}/upcoming`)
        .then(response => {
            if (response.ok) {
                return response.json();
            }
            throw new Error('Failed to load doctor appointments');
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

                    // Determine if appointment is today
                    const today = new Date();
                    const isToday = appointmentDate.getDate() === today.getDate() &&
                                   appointmentDate.getMonth() === today.getMonth() &&
                                   appointmentDate.getFullYear() === today.getFullYear();

                    // Determine status badge class
                    let statusBadgeClass = 'bg-primary';
                    if (isToday) {
                        statusBadgeClass = 'bg-danger';
                    }
                    if (appointment.hasConflict) {
                        statusBadgeClass = appointment.conflictStatus === 'PENDING' ? 'bg-warning' : 'bg-info';
                    }

                    // Create appointment card
                    html += `
                    <div class="col-md-6 mb-4">
                        <div class="card h-100 ${appointment.hasConflict ? 'border-warning' : ''}">
                            <div class="card-header d-flex justify-content-between align-items-center">
                                <h6 class="mb-0">Patient: ${appointment.patient.fullName}</h6>
                                <span class="badge ${statusBadgeClass}">${isToday ? 'TODAY' : appointment.status}</span>
                            </div>
                            <div class="card-body">
                                <p><i class="bi bi-calendar-date"></i> <strong>Date:</strong> ${formattedDate}</p>
                                <p><i class="bi bi-card-text"></i> <strong>Type:</strong> ${appointment.appointmentType || 'General Checkup'}</p>
                                ${appointment.notes ? `<p><i class="bi bi-journal"></i> <strong>Notes:</strong> ${appointment.notes}</p>` : ''}
                                
                                ${appointment.hasConflict ? 
                                `<div class="alert alert-warning mt-2 mb-2">
                                    <small><strong>Conflict reported:</strong> ${appointment.conflictDescription}</small>
                                </div>` : ''}
                            </div>
                            <div class="card-footer bg-transparent d-flex justify-content-between">
                                <button class="btn btn-sm btn-outline-primary add-report" data-appointment-id="${appointment.id}">
                                    <i class="bi bi-file-earmark-plus"></i> Add Report
                                </button>
                                <button class="btn btn-sm btn-outline-secondary view-patient" data-patient-id="${appointment.patient.id}">
                                    <i class="bi bi-person"></i> Patient Details
                                </button>
                            </div>
                        </div>
                    </div>
                    `;
                });

                appointmentsContainer.innerHTML = html;

                // Add event listeners for add report buttons
                document.querySelectorAll('.add-report').forEach(button => {
                    button.addEventListener('click', function() {
                        const appointmentId = this.getAttribute('data-appointment-id');
                        window.location.href = `/report-form.html?appointmentId=${appointmentId}`;
                    });
                });

                // Add event listeners for view patient buttons
                document.querySelectorAll('.view-patient').forEach(button => {
                    button.addEventListener('click', function() {
                        const patientId = this.getAttribute('data-patient-id');
                        window.location.href = `/patient-details.html?patientId=${patientId}`;
                    });
                });

            } else {
                appointmentsContainer.innerHTML = `
                <div class="col-12">
                    <div class="text-center py-4">
                        <i class="bi bi-calendar-x fs-1 text-muted"></i>
                        <p class="mt-3">You have no upcoming appointments.</p>
                        <p class="text-muted">Your schedule is clear for now.</p>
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

// Load recent patients for the doctor dashboard
function loadRecentPatients(doctorId) {
    const patientsContainer = document.getElementById('recentPatients');

    fetch(`/api/patients/doctor/${doctorId}/recent?limit=3`)
        .then(response => {
            if (response.ok) {
                return response.json();
            }
            throw new Error('Failed to load recent patients');
        })
        .then(patients => {
            if (patients && patients.length > 0) {
                let html = '<div class="list-group list-group-flush">';

                patients.forEach(patient => {
                    const registeredDate = new Date(patient.registeredDate);
                    const formattedDate = registeredDate.toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                    });

                    html += `
                    <div class="list-group-item d-flex align-items-center">
                        <img src="${patient.profileImageUrl || 'https://via.placeholder.com/50'}" class="patient-avatar">
                        <div class="flex-grow-1">
                            <div class="d-flex justify-content-between">
                                <h6 class="mb-0">${patient.fullName}</h6>
                                <span class="activity-time">Added on ${formattedDate}</span>
                            </div>
                            <p class="mb-0 text-muted">
                                <i class="fas fa-id-card me-1"></i> ID: ${patient.id} 
                                <i class="fas fa-envelope ms-2 me-1"></i> ${patient.email || 'No email'}
                            </p>
                        </div>
                    </div>`;
                });

                html += '</div>';
                patientsContainer.innerHTML = html;
            } else {
                patientsContainer.innerHTML = `
                <div class="text-center py-4">
                    <i class="fas fa-users-slash fs-1 text-muted"></i>
                    <p class="mt-3">No recent patients found.</p>
                </div>`;
            }
        })
        .catch(error => {
            console.error('Error loading recent patients:', error);
            patientsContainer.innerHTML = `
            <div class="col-12">
                <div class="alert alert-danger">
                    <i class="fas fa-exclamation-triangle me-2"></i>
                    Error loading patient data. Please try refreshing the page.
                </div>
            </div>`;
        });
}

// Function to initialize patient demographics chart
function initPatientDemographicsChart() {
    const ctx = document.getElementById('patientDemographicsChart')?.getContext('2d');
    if (!ctx) return; // Exit if chart element doesn't exist

    // Sample data - in a real application, this would come from your backend
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Male', 'Female', 'Other'],
            datasets: [{
                data: [25, 15, 2],
                backgroundColor: ['#2196F3', '#FF6384', '#4CAF50'],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
                },
                title: {
                    display: true,
                    text: 'Patient Gender Distribution'
                }
            }
        }
    });
}
