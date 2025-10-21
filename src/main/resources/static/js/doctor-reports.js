// Doctor Reports Management JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Initialize components
    initializeReportForm();
    loadPatients();
    loadDoctorReports();

    // Setup event listeners
    document.getElementById('reportForm').addEventListener('submit', handleReportSubmit);
    document.getElementById('patientSelect').addEventListener('change', loadPatientAppointments);
});

function initializeReportForm() {
    // Set default visit date to today
    document.getElementById('visitDate').valueAsDate = new Date();

    // Clear form fields
    document.getElementById('reportId').value = '';
    document.getElementById('appointmentSelect').innerHTML = '<option value="" selected>-- Select Appointment --</option>';
    document.getElementById('reportType').value = '';
    document.getElementById('reportFile').value = '';
}

function loadPatients() {
    const patientSelect = document.getElementById('patientSelect');
    patientSelect.innerHTML = '<option value="" selected>-- Loading Patients --</option>';

    // Get current doctor ID from session or localStorage
    const doctorId = sessionStorage.getItem('userId') || localStorage.getItem('userId');

    fetch(`/api/appointments/doctor/${doctorId}`)
        .then(response => {
            if (!response.ok) {
                throw new Error('Failed to load appointments');
            }
            return response.json();
        })
        .then(appointments => {
            // Extract unique patients
            const patients = new Map();
            appointments.forEach(appointment => {
                if (appointment.patient && !patients.has(appointment.patient.id)) {
                    patients.set(appointment.patient.id, appointment.patient);
                }
            });

            // Clear and populate patient select
            patientSelect.innerHTML = '<option value="" selected>-- Select Patient --</option>';

            Array.from(patients.values()).sort((a, b) => a.fullName.localeCompare(b.fullName))
                .forEach(patient => {
                    const option = document.createElement('option');
                    option.value = patient.id;
                    option.textContent = patient.fullName;
                    patientSelect.appendChild(option);
                });
        })
        .catch(error => {
            console.error('Error loading patients:', error);
            patientSelect.innerHTML = '<option value="" selected>-- Error Loading Patients --</option>';
            document.getElementById('patientLoadError').style.display = 'block';
        });
}

function loadPatientAppointments() {
    const patientId = document.getElementById('patientSelect').value;
    const appointmentSelect = document.getElementById('appointmentSelect');

    if (!patientId) {
        appointmentSelect.innerHTML = '<option value="" selected>-- Select Patient First --</option>';
        return;
    }

    appointmentSelect.innerHTML = '<option value="" selected>-- Loading Appointments --</option>';

    // Get current doctor ID from session or localStorage
    const doctorId = sessionStorage.getItem('userId') || localStorage.getItem('userId');

    fetch(`/api/appointments/patient/${patientId}`)
        .then(response => {
            if (!response.ok) {
                throw new Error('Failed to load appointments');
            }
            return response.json();
        })
        .then(appointments => {
            // Filter appointments for current doctor
            const doctorAppointments = appointments.filter(appointment =>
                appointment.doctor && appointment.doctor.id.toString() === doctorId);

            // Clear and populate appointment select
            appointmentSelect.innerHTML = '<option value="" selected>-- Select Appointment --</option>';

            // Sort appointments by date (most recent first)
            doctorAppointments.sort((a, b) => new Date(b.appointmentDate) - new Date(a.appointmentDate))
                .forEach(appointment => {
                    const date = new Date(appointment.appointmentDate);
                    const option = document.createElement('option');
                    option.value = appointment.id;
                    option.textContent = `${date.toLocaleDateString()} ${date.toLocaleTimeString()} - ${appointment.status}`;
                    appointmentSelect.appendChild(option);
                });

            if (doctorAppointments.length === 0) {
                appointmentSelect.innerHTML = '<option value="" selected>-- No Appointments Found --</option>';
            }
        })
        .catch(error => {
            console.error('Error loading appointments:', error);
            appointmentSelect.innerHTML = '<option value="" selected>-- Error Loading Appointments --</option>';
        });
}

function handleReportSubmit(event) {
    event.preventDefault();

    // Get form elements
    const patientId = document.getElementById('patientSelect').value;
    const appointmentId = document.getElementById('appointmentSelect').value;
    const reportType = document.getElementById('reportType').value;
    const reportFile = document.getElementById('reportFile').files[0];

    // Validate form
    if (!patientId || !appointmentId || !reportType || !reportFile) {
        alert('Please fill in all required fields and select a file.');
        return;
    }

    // Get current doctor ID from session or localStorage
    const doctorId = sessionStorage.getItem('userId') || localStorage.getItem('userId');

    // Create form data for file upload
    const formData = new FormData();
    formData.append('doctorId', doctorId);
    formData.append('patientId', patientId);
    formData.append('appointmentId', appointmentId);
    formData.append('reportType', reportType);
    formData.append('file', reportFile);

    // Show loading indicator
    const submitBtn = document.getElementById('submitReport');
    const originalBtnText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Uploading...';

    // Submit form
    fetch('/api/reports/upload', {
        method: 'POST',
        body: formData
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        return response.json();
    })
    .then(data => {
        if (data.success) {
            // Show success message
            alert('Report uploaded successfully!');

            // Clear form
            initializeReportForm();
            document.getElementById('patientSelect').value = '';
            document.getElementById('reportFile').value = '';

            // Refresh reports table
            loadDoctorReports();
        } else {
            alert(`Failed to upload report: ${data.message}`);
        }
    })
    .catch(error => {
        console.error('Error uploading report:', error);
        alert('An error occurred while uploading the report. Please try again.');
    })
    .finally(() => {
        // Reset button state
        submitBtn.disabled = false;
        submitBtn.textContent = originalBtnText;
    });
}

function loadDoctorReports() {
    const reportsTableBody = document.getElementById('reportsTableBody');
    const noReportsMessage = document.getElementById('noReportsMessage');

    // Show loading indicator
    reportsTableBody.innerHTML = `
        <tr>
            <td colspan="8" class="text-center">
                <div class="spinner-border text-primary" role="status">
                    <span class="visually-hidden">Loading...</span>
                </div>
                <p class="mt-2">Loading reports...</p>
            </td>
        </tr>
    `;

    // Get current doctor ID from session or localStorage
    const doctorId = sessionStorage.getItem('userId') || localStorage.getItem('userId');

    fetch(`/api/reports/doctor/${doctorId}`)
        .then(response => {
            if (!response.ok) {
                throw new Error('Failed to load reports');
            }
            return response.json();
        })
        .then(reports => {
            if (reports.length === 0) {
                if (noReportsMessage) {
                    noReportsMessage.classList.remove('d-none');
                }
                reportsTableBody.innerHTML = '';
                return;
            }

            if (noReportsMessage) {
                noReportsMessage.classList.add('d-none');
            }

            // Clear and populate reports table
            reportsTableBody.innerHTML = '';

            // Sort reports by upload date (newest first)
            reports.sort((a, b) => new Date(b.uploadDate) - new Date(a.uploadDate))
                .forEach(report => {
                    const row = document.createElement('tr');

                    // Format dates
                    const uploadDate = new Date(report.uploadDate).toLocaleString();
                    const visitDate = new Date(report.visitDate).toLocaleString();

                    row.innerHTML = `
                        <td>${report.id}</td>
                        <td>${report.patientName}</td>
                        <td>${report.reportType}</td>
                        <td>${visitDate}</td>
                        <td>${report.status}</td>
                        <td>${uploadDate}</td>
                        <td>
                            <div class="report-file-link">
                                <i class="bi bi-file-earmark-text"></i>
                                ${report.filePath.split('/').pop()}
                            </div>
                        </td>
                        <td>
                            <button class="btn btn-sm btn-info me-1" onclick="viewReport(${report.id})">
                                <i class="bi bi-eye"></i>
                            </button>
                            <a href="/api/reports/download/${report.id}" class="btn btn-sm btn-success me-1" download>
                                <i class="bi bi-download"></i>
                            </a>
                            <button class="btn btn-sm btn-danger" onclick="confirmDeleteReport(${report.id})">
                                <i class="bi bi-trash"></i>
                            </button>
                        </td>
                    `;

                    reportsTableBody.appendChild(row);
                });
        })
        .catch(error => {
            console.error('Error loading reports:', error);
            reportsTableBody.innerHTML = `
                <tr>
                    <td colspan="8" class="text-center text-danger">
                        <i class="bi bi-exclamation-triangle-fill"></i> Failed to load reports. Please refresh the page.
                    </td>
                </tr>
            `;
        });
}

function viewReport(reportId) {
    // Get modal elements
    const modal = new bootstrap.Modal(document.getElementById('reportPreviewModal'));
    const modalTitle = document.getElementById('reportPreviewModalLabel');
    const modalContent = document.getElementById('reportPreviewContent');
    const downloadBtn = document.getElementById('downloadReportBtn');

    // Show loading
    modalTitle.textContent = 'Loading Report...';
    modalContent.innerHTML = `
        <div class="d-flex justify-content-center p-5">
            <div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Loading...</span>
            </div>
        </div>
    `;

    // Show modal
    modal.show();

    // Fetch report details
    fetch(`/api/reports/${reportId}`)
        .then(response => {
            if (!response.ok) {
                throw new Error('Failed to load report details');
            }
            return response.json();
        })
        .then(report => {
            // Update modal title
            modalTitle.textContent = `${report.reportType} - ${report.patientName}`;

            // Determine file type
            const filePath = report.filePath;
            const fileExtension = filePath.split('.').pop().toLowerCase();

            // Set download link
            downloadBtn.href = `/api/reports/download/${report.id}`;

            // Update modal content based on file type
            if (['jpg', 'jpeg', 'png', 'gif'].includes(fileExtension)) {
                // Image preview
                modalContent.innerHTML = `
                    <img src="/api/reports/download/${report.id}" class="img-fluid" alt="Report image">
                    <div class="mt-3">
                        <p><strong>Patient:</strong> ${report.patientName}</p>
                        <p><strong>Report Type:</strong> ${report.reportType}</p>
                        <p><strong>Visit Date:</strong> ${new Date(report.visitDate).toLocaleString()}</p>
                    </div>
                `;
            } else if (fileExtension === 'pdf') {
                // PDF preview (embed)
                modalContent.innerHTML = `
                    <div class="ratio ratio-16x9">
                        <embed src="/api/reports/download/${report.id}" type="application/pdf">
                    </div>
                    <div class="mt-3">
                        <p><strong>Patient:</strong> ${report.patientName}</p>
                        <p><strong>Report Type:</strong> ${report.reportType}</p>
                        <p><strong>Visit Date:</strong> ${new Date(report.visitDate).toLocaleString()}</p>
                    </div>
                `;
            } else {
                // Generic file preview
                modalContent.innerHTML = `
                    <div class="text-center py-5">
                        <i class="bi bi-file-earmark-text fs-1 mb-3"></i>
                        <p class="mb-4">This file type cannot be previewed directly.</p>
                        <a href="/api/reports/download/${report.id}" class="btn btn-primary" download>
                            <i class="bi bi-download me-2"></i> Download to View
                        </a>
                    </div>
                    <div class="mt-3">
                        <p><strong>Patient:</strong> ${report.patientName}</p>
                        <p><strong>Report Type:</strong> ${report.reportType}</p>
                        <p><strong>Visit Date:</strong> ${new Date(report.visitDate).toLocaleString()}</p>
                    </div>
                `;
            }
        })
        .catch(error => {
            console.error('Error loading report details:', error);
            modalContent.innerHTML = `
                <div class="alert alert-danger">
                    <i class="bi bi-exclamation-triangle-fill me-2"></i>
                    Failed to load report details. Please try again.
                </div>
            `;
        });
}

function confirmDeleteReport(reportId) {
    // Get confirmation from user
    if (confirm('Are you sure you want to delete this report? This action cannot be undone.')) {
        deleteReport(reportId);
    }
}

function deleteReport(reportId) {
    fetch(`/api/reports/${reportId}`, {
        method: 'DELETE'
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Failed to delete report');
        }
        return response.json();
    })
    .then(data => {
        if (data.success) {
            // Show success message
            alert('Report deleted successfully!');

            // Refresh reports table
            loadDoctorReports();
        } else {
            alert(`Failed to delete report: ${data.message}`);
        }
    })
    .catch(error => {
        console.error('Error deleting report:', error);
        alert('An error occurred while deleting the report. Please try again.');
    });
}
