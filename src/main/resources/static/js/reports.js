// Global variables to track state
let currentEditingReportId = null;
let currentUserReports = [];
let deleteTargetId = null;
let deleteModal;
let reportPreviewModal;
let currentUserId = null;
let currentUserRole = null;

/**
 * Format a date as YYYY-MM-DD for input fields
 * @param {Date} date - Date object to format
 * @return {string} Formatted date string
 */
function formatDateForInput(date) {
    if (!date) return '';

    try {
        return date.toISOString().split('T')[0];
    } catch (e) {
        console.error('Error formatting date:', e);
        return '';
    }
}

document.addEventListener('DOMContentLoaded', function() {
    // Initialize the delete confirmation modal
    deleteModal = new bootstrap.Modal(document.getElementById('deleteModal'));
    reportPreviewModal = new bootstrap.Modal(document.getElementById('reportPreviewModal'));

    // Setup the confirm delete button event listener
    document.getElementById('confirmDeleteBtn').addEventListener('click', confirmDeleteReport);

    // Hide error messages initially
    if (document.getElementById('patientLoadError')) {
        document.getElementById('patientLoadError').style.display = 'none';
    }

    // Get current user info (doctor)
    loadCurrentUser();

    // Add event listeners
    document.getElementById('reportForm').addEventListener('submit', submitReport);

    // Add event listener for patient dropdown
    document.getElementById('patientSelect').addEventListener('change', function() {
        const selectedPatientId = this.value;
        if (selectedPatientId) {
            document.getElementById('patientId').value = selectedPatientId;
            loadReportsForPatient(selectedPatientId);
        } else {
            // Clear reports if no patient selected
            document.getElementById('reportsTableBody').innerHTML = '';
            document.getElementById('noReportsMessage').classList.remove('d-none');
            document.getElementById('noReportsMessage').textContent = "Please select a patient to view their reports.";
        }
    });

    // Add event listener for file input to show preview
    document.getElementById('reportFile').addEventListener('change', handleFileSelect);

    // Add event listener for the reset form button
    document.getElementById('resetForm').addEventListener('click', resetForm);

    // Set today's date as default for visit date
    const today = new Date();
    document.getElementById('visitDate').value = formatDateForInput(today);
});

// Function to load current user information
function loadCurrentUser() {
    // Try to get user info from the API
    fetch('/api/user-info')
        .then(response => {
            if (!response.ok) {
                // Fallback endpoint
                return fetch('/api/feedback/user-info');
            }
            return response;
        })
        .then(response => {
            if (!response.ok) {
                throw new Error('Not authenticated');
            }
            return response.json();
        })
        .then(data => {
            // Store user info
            currentUserId = data.userId;
            currentUserRole = data.role ? data.role.toUpperCase() : 'DOCTOR'; // Default to doctor role

            console.log(`User authenticated as ${currentUserRole} with ID: ${currentUserId}`);

            // Always load patients for doctor interface
            loadPatientsForDropdown();
        })
        .catch(error => {
            console.error('Error fetching user info:', error);

            // For development/testing, default to doctor role
            currentUserRole = 'DOCTOR';
            currentUserId = 1; // Default doctor ID for testing

            // Show development mode notice
            const alertDiv = document.createElement('div');
            alertDiv.className = 'alert alert-warning alert-dismissible fade show';
            alertDiv.innerHTML = `
                <strong>Development Mode:</strong> Using default doctor role.
                <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
            `;
            document.querySelector('.content').prepend(alertDiv);

            // Load sample patients for development
            loadPatientsForDropdown();
        });
}

// Function to load patients for dropdown
function loadPatientsForDropdown() {
    console.log("Loading patients for dropdown...");

    // Try to fetch patients from API
    fetch('/api/patients')
        .then(response => {
            if (!response.ok) {
                // Try alternate endpoint
                return fetch('/api/users?role=PATIENT');
            }
            return response;
        })
        .then(response => {
            if (!response.ok) {
                throw new Error('Failed to fetch patients');
            }
            return response.json();
        })
        .then(patients => {
            if (Array.isArray(patients) && patients.length > 0) {
                populatePatientDropdown(patients);
            } else {
                throw new Error('No patients found');
            }
        })
        .catch(error => {
            console.error('Error loading patients:', error);

            if (document.getElementById('patientLoadError')) {
                document.getElementById('patientLoadError').style.display = 'block';
            }

            // Use sample data for development
            addSamplePatients();
        });
}

// Function to populate the patient dropdown with data
function populatePatientDropdown(patients) {
    const patientSelect = document.getElementById('patientSelect');

    // Clear existing options except the first one
    while (patientSelect.options.length > 1) {
        patientSelect.remove(1);
    }

    // Add patients to dropdown
    patients.forEach(patient => {
        const option = document.createElement('option');
        option.value = patient.id;

        // Format the patient name based on available data
        const fullName = patient.fullName ||
                        (patient.firstName && patient.lastName ? `${patient.firstName} ${patient.lastName}` : null) ||
                        (patient.firstname && patient.lastname ? `${patient.firstname} ${patient.lastname}` : null) ||
                        `Patient ${patient.id}`;

        option.textContent = `${fullName} (ID: ${patient.id})`;
        patientSelect.appendChild(option);
    });

    console.log(`Added ${patients.length} patients to dropdown`);
}

// Function to add sample patients for development
function addSamplePatients() {
    const samplePatients = [
        { id: 1, name: "Alice Johnson" },
        { id: 2, name: "Bob Smith" },
        { id: 3, name: "Charlie Wilson" },
        { id: 4, name: "Diana Parker" },
        { id: 5, name: "Edward Davis" },
        { id: 6, name: "Fiona Miller" },
        { id: 7, name: "George Thompson" },
        { id: 8, name: "Hannah White" },
        { id: 9, name: "Ian Taylor" },
        { id: 10, name: "Jessica Brown" }
    ];

    const patientSelect = document.getElementById('patientSelect');

    // Clear existing options except the first one
    while (patientSelect.options.length > 1) {
        patientSelect.remove(1);
    }

    // Add sample patients
    samplePatients.forEach(patient => {
        const option = document.createElement('option');
        option.value = patient.id;
        option.textContent = `${patient.name} (ID: ${patient.id})`;
        patientSelect.appendChild(option);
    });

    console.log(`Added ${samplePatients.length} sample patients to dropdown`);
}

// Function to handle file selection and show preview
function handleFileSelect(event) {
    const fileInput = event.target;
    const previewContainer = document.getElementById('filePreview');
    previewContainer.innerHTML = ''; // Clear previous previews

    if (fileInput.files && fileInput.files[0]) {
        const file = fileInput.files[0];

        // Check if file size is within limits (5MB)
        if (file.size > 5 * 1024 * 1024) {
            alert('File size exceeds 5MB limit. Please choose a smaller file.');
            fileInput.value = '';
            return;
        }

        // Create a preview based on file type
        if (file.type.startsWith('image/')) {
            // For images, show a thumbnail
            const img = document.createElement('img');
            img.className = 'file-preview img-thumbnail';
            img.src = URL.createObjectURL(file);
            img.onload = function() {
                URL.revokeObjectURL(this.src);
            };
            previewContainer.appendChild(img);
        } else {
            // For other file types (PDFs, docs), show icon and filename
            const fileInfo = document.createElement('div');
            fileInfo.className = 'alert alert-info d-flex align-items-center';

            let fileIcon = 'bi-file-earmark';
            if (file.type === 'application/pdf') {
                fileIcon = 'bi-file-earmark-pdf';
            } else if (file.type.includes('word')) {
                fileIcon = 'bi-file-earmark-word';
            }

            fileInfo.innerHTML = `
                <i class="bi ${fileIcon} fs-4 me-2"></i>
                <span>${file.name} (${(file.size / 1024).toFixed(1)} KB)</span>
            `;
            previewContainer.appendChild(fileInfo);
        }
    }
}

// Function to submit a new report
function submitReport(event) {
    event.preventDefault();

    const form = document.getElementById('reportForm');
    const formData = new FormData(form);

    // Get patient ID from the dropdown
    const patientId = document.getElementById('patientSelect').value;
    formData.set('patientId', patientId);

    // Set doctor ID to current user ID
    formData.set('doctorId', currentUserId);

    // Validate form
    if (!patientId) {
        alert('Please select a patient');
        return;
    }

    const appointmentId = formData.get('appointmentId');
    if (!appointmentId) {
        alert('Please enter an appointment ID');
        return;
    }

    const reportType = formData.get('reportType');
    if (!reportType) {
        alert('Please select a report type');
        return;
    }

    const status = formData.get('status');
    if (!status) {
        alert('Please select a status');
        return;
    }

    const reportFile = document.getElementById('reportFile').files[0];
    if (!reportFile && !currentEditingReportId) {
        alert('Please upload a report document');
        return;
    }

    // Update UI to show loading state
    const submitButton = document.getElementById('submitReport');
    const originalButtonText = submitButton.textContent;
    submitButton.disabled = true;
    submitButton.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Submitting...';

    // Create FormData object to handle file upload
    const uploadData = new FormData();
    uploadData.append('doctorId', currentUserId);
    uploadData.append('patientId', patientId);
    uploadData.append('appointmentId', appointmentId);
    uploadData.append('reportType', reportType);
    uploadData.append('visitDate', formData.get('visitDate'));
    uploadData.append('status', status); // Use the selected status

    // Only append file if it exists (for new reports or when updating with new file)
    if (reportFile) {
        uploadData.append('reportFile', reportFile);
    }

    // Get report ID if we're editing an existing report
    const reportId = formData.get('reportId');
    let apiUrl = '/api/health-reports/submit';
    let method = 'POST';

    if (reportId) {
        apiUrl = `/api/health-reports/${reportId}`;
        method = 'PUT';
        uploadData.append('id', reportId);
    }

    // Send to server
    fetch(apiUrl, {
        method: method,
        body: uploadData
    })
    .then(response => {
        if (!response.ok) {
            throw new Error(`Server responded with ${response.status}: ${response.statusText}`);
        }
        return response.json();
    })
    .then(savedReport => {
        console.log('Report saved successfully:', savedReport);

        // Show success message
        const action = reportId ? "updated" : "created";
        alert(`Report successfully ${action}!`);

        // Reset form
        resetForm();

        // Reload reports for the selected patient
        loadReportsForPatient(patientId);
    })
    .catch(error => {
        console.error('Error saving report:', error);
        alert(`Error: ${error.message}. Please try again.`);

        // Also save to localStorage as a backup
        const tempReport = {
            id: reportId || Date.now(),
            doctorId: currentUserId,
            patientId: parseInt(patientId),
            appointmentId: parseInt(appointmentId),
            reportType: reportType,
            visitDate: formData.get('visitDate'),
            status: status, // Use the selected status
            uploadDate: new Date().toISOString(),
            hasFile: reportFile ? true : false,
            fileName: reportFile ? reportFile.name : null
        };

        // If there's a file, store it in sessionStorage (temporary)
        if (reportFile) {
            const reader = new FileReader();
            reader.onload = function(e) {
                // Store the file data in sessionStorage
                sessionStorage.setItem(`report_file_${tempReport.id}`, e.target.result);

                // Save report data to localStorage
                saveReportToLocalStorage(tempReport, reportId ? "updated" : "created");

                // Load reports from localStorage as fallback
                loadReportsFromLocalStorage(patientId);
            };
            reader.readAsDataURL(reportFile);
        } else {
            // If no file, just save the report data
            saveReportToLocalStorage(tempReport, reportId ? "updated" : "created");

            // Load reports from localStorage as fallback
            loadReportsFromLocalStorage(patientId);
        }
    })
    .finally(() => {
        // Re-enable the submit button
        submitButton.disabled = false;
        submitButton.textContent = originalButtonText;
    });
}

// Function to save report to localStorage (for offline/development use)
function saveReportToLocalStorage(report, action) {
    const reports = JSON.parse(localStorage.getItem('healthReports') || '[]');

    // Check if report already exists
    const existingIndex = reports.findIndex(r => r.id == report.id);

    if (existingIndex >= 0) {
        reports[existingIndex] = {...reports[existingIndex], ...report};
    } else {
        reports.push(report);
    }

    localStorage.setItem('healthReports', JSON.stringify(reports));
    console.log(`Report ${action} in localStorage:`, report);
}

// Function to load reports for the selected patient
function loadReportsForPatient(patientId) {
    if (!patientId) {
        console.error('No patient ID provided');
        return;
    }

    console.log(`Loading reports for patient ID: ${patientId}`);

    // First try to get reports from the server
    fetch(`/api/health-reports/patient/${patientId}`)
        .then(response => {
            if (!response.ok) {
                throw new Error(`Server responded with ${response.status}: ${response.statusText}`);
            }
            return response.json();
        })
        .then(reports => {
            console.log(`Loaded ${reports.length} reports for patient ${patientId}`);

            // Update global variable with reports
            currentUserReports = reports;

            // Store in localStorage for offline access
            localStorage.setItem('healthReports', JSON.stringify(reports));

            // Display the reports
            displayReports(reports, patientId);
        })
        .catch(error => {
            console.error('Error loading reports from server:', error);

            // Try to load from localStorage as fallback
            loadReportsFromLocalStorage(patientId);
        });
}

// Function to load reports from localStorage (fallback)
function loadReportsFromLocalStorage(patientId) {
    console.log(`Trying to load reports for patient ${patientId} from localStorage`);

    const allReports = JSON.parse(localStorage.getItem('healthReports') || '[]');
    const patientReports = allReports.filter(report =>
        report.patientId == patientId || (report.patient && report.patient.id == patientId)
    );

    // Update global variable
    currentUserReports = patientReports;

    // Display reports
    displayReports(patientReports, patientId);

    // Show offline mode notice
    const alertDiv = document.createElement('div');
    alertDiv.className = 'alert alert-info alert-dismissible fade show';
    alertDiv.innerHTML = `
        <strong>Offline Mode:</strong> Showing locally saved reports.
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    `;
    document.querySelector('.content').prepend(alertDiv);

    // Auto-dismiss after 5 seconds
    setTimeout(() => {
        if (alertDiv.parentNode) {
            alertDiv.classList.remove('show');
            setTimeout(() => alertDiv.remove(), 500);
        }
    }, 5000);
}

// Function to display reports in the table
function displayReports(reports, patientId) {
    const tableBody = document.getElementById('reportsTableBody');
    const noReportsMessage = document.getElementById('noReportsMessage');

    // Clear existing rows
    tableBody.innerHTML = '';

    // If no reports available
    if (!reports || reports.length === 0) {
        noReportsMessage.classList.remove('d-none');
        noReportsMessage.textContent = `No reports found for this patient.`;
        return;
    }

    // Hide no reports message if we have reports
    noReportsMessage.classList.add('d-none');

    // Format and display each report
    reports.forEach(report => {
        const row = document.createElement('tr');

        // Format dates
        const visitDate = report.visitDate ? formatDate(report.visitDate) : 'N/A';
        const uploadDate = report.uploadDate ? formatDate(report.uploadDate) : formatDate(new Date().toISOString());

        // Get patient information from dropdown for display
        let patientName = `Patient ID: ${patientId}`;
        const patientSelect = document.getElementById('patientSelect');
        if (patientSelect) {
            for (let i = 0; i < patientSelect.options.length; i++) {
                if (patientSelect.options[i].value == patientId) {
                    patientName = patientSelect.options[i].text;
                    break;
                }
            }
        }

        // Check if report has file
        const hasFile = report.hasFile || report.fileName || report.filePath;

        // File display cell content
        let fileCell = '<span class="text-muted">No file uploaded</span>';

        if (hasFile) {
            // Get file type and icon
            let fileIcon = 'bi-file-earmark';
            let fileName = report.fileName || 'Report Document';

            if (fileName.toLowerCase().endsWith('.pdf')) {
                fileIcon = 'bi-file-earmark-pdf';
            } else if (fileName.toLowerCase().match(/\.docx?$/)) {
                fileIcon = 'bi-file-earmark-word';
            } else if (fileName.toLowerCase().match(/\.(jpg|jpeg|png|gif)$/)) {
                fileIcon = 'bi-file-earmark-image';
            }

            // Create view button
            fileCell = `
                <button class="btn btn-sm btn-info view-report" data-id="${report.id}" data-filename="${fileName}">
                    <i class="bi ${fileIcon}"></i> View Report
                </button>
            `;
        }

        row.innerHTML = `
            <td>${report.id}</td>
            <td>${patientName}</td>
            <td>${report.reportType || 'N/A'}</td>
            <td>${visitDate}</td>
            <td>
                <span class="badge ${getStatusBadgeClass(report.status)}">
                    ${report.status || 'Pending'}
                </span>
            </td>
            <td>${uploadDate}</td>
            <td>${fileCell}</td>
            <td>
                <div class="btn-group btn-group-sm" role="group">
                    <button type="button" class="btn btn-primary edit-report" data-id="${report.id}">
                        <i class="bi bi-pencil"></i> Edit
                    </button>
                    <button type="button" class="btn btn-danger delete-report" data-id="${report.id}">
                        <i class="bi bi-trash"></i> Delete
                    </button>
                </div>
            </td>
        `;

        tableBody.appendChild(row);
    });

    // Add event listeners to the buttons
    document.querySelectorAll('.edit-report').forEach(button => {
        button.addEventListener('click', function() {
            const reportId = this.getAttribute('data-id');
            editReport(reportId);
        });
    });

    document.querySelectorAll('.delete-report').forEach(button => {
        button.addEventListener('click', function() {
            const reportId = this.getAttribute('data-id');
            deleteReport(reportId);
        });
    });

    document.querySelectorAll('.view-report').forEach(button => {
        button.addEventListener('click', function() {
            const reportId = this.getAttribute('data-id');
            const fileName = this.getAttribute('data-filename');
            viewReport(reportId, fileName);
        });
    });
}

// Function to format date for display
function formatDate(dateString) {
    try {
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return 'Invalid Date';

        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    } catch (e) {
        return 'Invalid Date';
    }
}

// Function to get the appropriate Bootstrap badge class based on status
function getStatusBadgeClass(status) {
    if (!status) return 'bg-secondary';

    const lowerStatus = status.toLowerCase();

    if (lowerStatus === 'active') return 'bg-success';
    if (lowerStatus === 'pending') return 'bg-warning text-dark';
    if (lowerStatus === 'archived') return 'bg-secondary';
    if (lowerStatus === 'deleted') return 'bg-danger';

    return 'bg-primary';
}

// Function to edit a report
function editReport(reportId) {
    console.log(`Editing report with ID: ${reportId}`);

    // Find the report in our list
    const report = currentUserReports.find(r => r.id == reportId);

    if (!report) {
        alert('Report not found. Please refresh the page and try again.');
        return;
    }

    // Set form values
    document.getElementById('reportId').value = report.id;

    // Set patient dropdown to this patient
    const patientId = report.patientId || (report.patient ? report.patient.id : null);
    if (patientId) {
        const patientSelect = document.getElementById('patientSelect');
        for (let i = 0; i < patientSelect.options.length; i++) {
            if (patientSelect.options[i].value == patientId) {
                patientSelect.selectedIndex = i;
                document.getElementById('patientId').value = patientId;
                break;
            }
        }
    }

    // Set other form fields
    document.getElementById('appointmentId').value = report.appointmentId;

    // Set report type
    const reportTypeSelect = document.getElementById('reportType');
    for (let i = 0; i < reportTypeSelect.options.length; i++) {
        if (reportTypeSelect.options[i].value === report.reportType) {
            reportTypeSelect.selectedIndex = i;
            break;
        }
    }

    // Set visit date
    if (report.visitDate) {
        // Handle different date formats
        let dateValue = report.visitDate;
        if (dateValue.includes('T')) {
            dateValue = dateValue.split('T')[0];
        } else if (dateValue.includes(' ')) {
            const parsedDate = new Date(dateValue);
            if (!isNaN(parsedDate.getTime())) {
                dateValue = formatDateForInput(parsedDate);
            }
        }
        document.getElementById('visitDate').value = dateValue;
    }

    // Set status
    if (report.status) {
        document.getElementById('status').value = report.status;
    }

    // Reset file input (we can't set file input values)
    document.getElementById('reportFile').value = '';
    document.getElementById('filePreview').innerHTML = '';
    document.getElementById('reportFile').required = false; // Make file not required when editing

    // Show a message if there's an existing file
    if (report.hasFile || report.fileName || report.filePath) {
        const fileName = report.fileName || 'existing document';
        document.getElementById('filePreview').innerHTML = `
            <div class="alert alert-secondary">
                <i class="bi bi-file-earmark me-2"></i>
                Existing file: <strong>${fileName}</strong>
                <div class="text-muted">Upload a new file to replace the existing one</div>
            </div>
        `;
    }

    // Update submit button text
    document.getElementById('submitReport').textContent = 'Update Report';

    // Store the ID of the report we're editing
    currentEditingReportId = reportId;

    // Scroll to the form
    document.getElementById('reportForm').scrollIntoView({ behavior: 'smooth' });
}

// Function to reset the form
function resetForm() {
    document.getElementById('reportForm').reset();
    document.getElementById('reportId').value = '';
    document.getElementById('patientId').value = '';
    document.getElementById('filePreview').innerHTML = '';
    document.getElementById('reportFile').required = true; // Make file required for new reports
    document.getElementById('submitReport').textContent = 'Submit Report Details';

    // Reset the current editing ID
    currentEditingReportId = null;

    // Set today's date
    const today = new Date();
    document.getElementById('visitDate').value = formatDateForInput(today);
}

// Function to delete a report
function deleteReport(reportId) {
    // Set the delete target ID
    deleteTargetId = reportId;

    // Show the delete confirmation modal
    deleteModal.show();
}

// Function to confirm deletion after modal confirmation
function confirmDeleteReport() {
    if (deleteTargetId) {
        // Hide the modal
        deleteModal.hide();

        // Show loading state
        const loadingMessage = document.createElement('div');
        loadingMessage.className = 'alert alert-info mt-3';
        loadingMessage.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Deleting report...';
        document.querySelector('.content').appendChild(loadingMessage);

        // Try to delete from server
        fetch(`/api/health-reports/${deleteTargetId}`, {
            method: 'DELETE'
        })
        .then(response => {
            if (!response.ok) {
                throw new Error(`Server responded with ${response.status}: ${response.statusText}`);
            }
            return response.json();
        })
        .then(result => {
            console.log('Report deleted from server:', result);

            // Show success message
            loadingMessage.className = 'alert alert-success mt-3';
            loadingMessage.innerHTML = 'Report successfully deleted!';

            // Also delete from localStorage
            deleteReportFromLocalStorage(deleteTargetId);

            // Reload reports after a short delay
            setTimeout(() => {
                loadingMessage.remove();

                // Reload reports for the selected patient
                const patientId = document.getElementById('patientSelect').value;
                if (patientId) {
                    loadReportsForPatient(patientId);
                }
            }, 1500);
        })
        .catch(error => {
            console.error('Error deleting report from server:', error);

            // Show error message but proceed with local deletion
            loadingMessage.className = 'alert alert-warning mt-3';
            loadingMessage.innerHTML = `
                <strong>Warning:</strong> Error deleting report from server, but removed from local view.
                <div class="small mt-1">${error.message}</div>
            `;

            // Delete from localStorage
            deleteReportFromLocalStorage(deleteTargetId);

            // Reload reports after a delay (local only)
            setTimeout(() => {
                loadingMessage.remove();

                // Reload reports for the selected patient
                const patientId = document.getElementById('patientSelect').value;
                if (patientId) {
                    loadReportsFromLocalStorage(patientId);
                }
            }, 2000);
        });
    }
}

// Function to delete a report from localStorage
function deleteReportFromLocalStorage(reportId) {
    const reports = JSON.parse(localStorage.getItem('healthReports') || '[]');
    const filteredReports = reports.filter(report => report.id != reportId);
    localStorage.setItem('healthReports', JSON.stringify(filteredReports));

    // Remove any associated file data
    sessionStorage.removeItem(`report_file_${reportId}`);
}

// Function to view a report
function viewReport(reportId, fileName) {
    console.log(`Viewing report ${reportId} with filename ${fileName}`);

    const previewContent = document.getElementById('reportPreviewContent');
    const downloadBtn = document.getElementById('downloadReportBtn');
    const modalTitle = document.getElementById('reportPreviewModalLabel');

    // Clear previous content
    previewContent.innerHTML = '<div class="spinner-border text-primary" role="status"><span class="visually-hidden">Loading...</span></div>';

    // Update modal title with file name
    modalTitle.textContent = fileName || 'Report Preview';

    // Show the modal
    reportPreviewModal.show();

    // Try to get the file from the server
    fetch(`/api/health-reports/${reportId}/file`)
        .then(response => {
            if (!response.ok) {
                throw new Error('Could not retrieve file from server');
            }

            // Check content type to handle the file appropriately
            const contentType = response.headers.get('Content-Type');

            // For images, we can display directly
            if (contentType && contentType.startsWith('image/')) {
                return response.blob().then(blob => {
                    const imageUrl = URL.createObjectURL(blob);

                    // Display the image
                    previewContent.innerHTML = `<img src="${imageUrl}" class="img-fluid" alt="Report Image">`;

                    // Set download link
                    downloadBtn.href = imageUrl;
                    downloadBtn.setAttribute('download', fileName || 'report-image.jpg');
                });
            }
            // For PDFs, we can use an embed
            else if (contentType === 'application/pdf') {
                return response.blob().then(blob => {
                    const pdfUrl = URL.createObjectURL(blob);

                    // Display the PDF in an embed
                    previewContent.innerHTML = `
                        <div class="ratio ratio-16x9" style="height: 500px;">
                            <embed src="${pdfUrl}" type="application/pdf" width="100%" height="100%">
                        </div>
                    `;

                    // Set download link
                    downloadBtn.href = pdfUrl;
                    downloadBtn.setAttribute('download', fileName || 'report.pdf');
                });
            }
            // For other file types, just show download link
            else {
                return response.blob().then(blob => {
                    const fileUrl = URL.createObjectURL(blob);

                    // Show generic file info
                    previewContent.innerHTML = `
                        <div class="alert alert-info p-5">
                            <h4 class="mb-3"><i class="bi bi-file-earmark me-2"></i> File Ready for Download</h4>
                            <p>This file type cannot be previewed directly in the browser.</p>
                            <p>Click the Download button below to save the file to your computer.</p>
                        </div>
                    `;

                    // Set download link
                    downloadBtn.href = fileUrl;
                    downloadBtn.setAttribute('download', fileName || 'report-document');
                });
            }
        })
        .catch(error => {
            console.error('Error loading report file:', error);

            // Try to get from session storage as fallback
            const fileData = sessionStorage.getItem(`report_file_${reportId}`);

            if (fileData) {
                // Determine if it's an image based on data URI
                if (fileData.startsWith('data:image/')) {
                    previewContent.innerHTML = `<img src="${fileData}" class="img-fluid" alt="Report Image">`;
                } else if (fileData.startsWith('data:application/pdf')) {
                    previewContent.innerHTML = `
                        <div class="alert alert-warning">
                            <p>PDF preview is not available in offline mode.</p>
                            <p>Click the Download button to save the file.</p>
                        </div>
                    `;
                } else {
                    previewContent.innerHTML = `
                        <div class="alert alert-info">
                            <p>File preview not available.</p>
                            <p>Click the Download button to save the file.</p>
                        </div>
                    `;
                }

                // Set download link
                downloadBtn.href = fileData;
                downloadBtn.setAttribute('download', fileName || 'report-document');
            } else {
                // Show error if no file found
                previewContent.innerHTML = `
                    <div class="alert alert-danger">
                        <h4 class="alert-heading">File Not Found</h4>
                        <p>The requested report file could not be retrieved.</p>
                        <hr>
                        <p class="mb-0">Error details: ${error.message}</p>
                    </div>
                `;

                // Disable download button
                downloadBtn.setAttribute('disabled', 'disabled');
                downloadBtn.classList.add('disabled');
            }
        });
}

