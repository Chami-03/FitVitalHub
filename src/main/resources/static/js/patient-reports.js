// Patient Reports JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Initialize AOS animation library
    if (typeof AOS !== 'undefined') {
        AOS.init({
            duration: 800,
            easing: 'ease-in-out'
        });
    }

    // Load user profile data
    loadUserProfile();

    // Add event listeners
    document.getElementById('resetFilters').addEventListener('click', resetFilters);
    document.getElementById('applyFilters').addEventListener('click', applyFilters);
});

function loadUserProfile() {
    // In a real application, this would fetch the user profile from an API
    fetch('/api/users/current')
        .then(response => {
            if (!response.ok) {
                throw new Error('Failed to load user data');
            }
            return response.json();
        })
        .then(user => {
            document.getElementById('userFullName').textContent = user.fullName || 'John Doe';
            document.getElementById('userEmail').textContent = user.email || 'patient@example.com';

            // Set avatar image
            if (user.profileImageUrl) {
                document.getElementById('userAvatar').src = user.profileImageUrl;
            } else {
                document.getElementById('userAvatar').src = '/profile-pictures/default-avatar.png';
            }

            // Store user ID for later use
            sessionStorage.setItem('currentUserId', user.id);

            // Load reports for this user
            loadPatientReports();
        })
        .catch(error => {
            console.error('Error loading user profile:', error);
            // Use default values for demo purposes
            document.getElementById('userFullName').textContent = 'John Doe';
            document.getElementById('userEmail').textContent = 'patient@example.com';
            document.getElementById('userAvatar').src = '/profile-pictures/default-avatar.png';

            // For demo, use user ID 1
            sessionStorage.setItem('currentUserId', '1');
            loadPatientReports();
        });
}

function resetFilters() {
    document.getElementById('reportTypeFilter').value = '';
    document.getElementById('startDate').value = '';
    document.getElementById('endDate').value = '';
    loadPatientReports();
}

function applyFilters() {
    const reportType = document.getElementById('reportTypeFilter').value;
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;

    loadPatientReports(reportType, startDate, endDate);
}

function loadPatientReports(reportType = '', startDate = '', endDate = '') {
    // Get the currently logged in user ID from session storage
    const currentUserId = sessionStorage.getItem('currentUserId') || '1'; // Default to 1 for demo

    // Hide no reports message initially
    const noReportsMessage = document.getElementById('noReportsMessage');
    if (noReportsMessage) {
        noReportsMessage.classList.add('d-none');
    }

    // Show loading indicator
    const tableBody = document.getElementById('patientReportsTable');
    tableBody.innerHTML = `
        <tr id="loadingRow">
            <td colspan="6" class="text-center py-4">
                <div class="spinner-border text-primary" role="status">
                    <span class="visually-hidden">Loading...</span>
                </div>
                <p class="mt-2">Loading your health reports...</p>
            </td>
        </tr>
    `;

    // Build the API URL with query parameters
    let apiUrl = `/api/reports/patient/${currentUserId}`;
    const params = new URLSearchParams();

    if (reportType) {
        params.append('reportType', reportType);
    }

    if (startDate) {
        params.append('startDate', startDate);
    }

    if (endDate) {
        params.append('endDate', endDate);
    }

    if (params.toString()) {
        apiUrl += '?' + params.toString();
    }

    // Fetch reports from the API
    fetch(apiUrl)
        .then(response => {
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            return response.json();
        })
        .then(reports => {
            displayReports(reports);
        })
        .catch(error => {
            console.error('Error fetching reports:', error);
            // For demo purposes, show sample data if API fails
            displaySampleReports();
        });
}

function displayReports(reports) {
    const tableBody = document.getElementById('patientReportsTable');

    // Clear existing rows
    tableBody.innerHTML = '';

    if (reports.length === 0) {
        // Show no reports message
        const noReportsMessage = document.getElementById('noReportsMessage');
        if (noReportsMessage) {
            noReportsMessage.classList.remove('d-none');
        }
        return;
    }

    // Add report rows
    reports.forEach(report => {
        const row = document.createElement('tr');

        // Format dates for display
        const visitDate = new Date(report.visitDate).toLocaleDateString();
        const uploadDate = new Date(report.uploadDate).toLocaleDateString();

        // Create status badge with appropriate color
        const statusClass = getStatusClass(report.status);

        row.innerHTML = `
            <td>${report.id}</td>
            <td>${report.reportType}</td>
            <td>${visitDate}</td>
            <td>${uploadDate}</td>
            <td><span class="badge ${statusClass}">${report.status}</span></td>
            <td>
                <button class="btn btn-sm btn-info me-2" onclick="viewReport(${report.id})">
                    <i class="bi bi-eye-fill"></i> View
                </button>
                <a href="/api/reports/download/${report.id}" class="btn btn-sm btn-success download-btn">
                    <i class="bi bi-download"></i> Download
                </a>
            </td>
        `;

        tableBody.appendChild(row);
    });
}

function getStatusClass(status) {
    if (!status) return 'bg-secondary';

    switch(status.toLowerCase()) {
        case 'pending': return 'bg-warning text-dark';
        case 'confirmed': return 'bg-info text-dark';
        case 'completed': return 'bg-success';
        case 'cancelled': return 'bg-danger';
        default: return 'bg-secondary';
    }
}

function viewReport(reportId) {
    const reportViewModal = document.getElementById('reportViewModal');
    if (!reportViewModal) return;

    const modal = new bootstrap.Modal(reportViewModal);

    // Reset modal content and show loading spinner
    document.getElementById('reportPreviewContent').innerHTML = `
        <div class="d-flex justify-content-center">
            <div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Loading...</span>
            </div>
        </div>
    `;

    // Set modal title
    document.getElementById('reportViewModalLabel').textContent = 'Loading Report...';

    // Show modal
    modal.show();

    // Fetch report details
    fetch(`/api/reports/${reportId}`)
        .then(response => {
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            return response.json();
        })
        .then(report => {
            displayReportPreview(report);
        })
        .catch(error => {
            console.error('Error fetching report details:', error);
            // Show error message in modal
            document.getElementById('reportPreviewContent').innerHTML = `
                <div class="alert alert-danger">
                    <i class="bi bi-exclamation-triangle-fill me-2"></i>
                    Failed to load report. Please try again later.
                </div>
            `;
        });
}

function displayReportPreview(report) {
    const previewElement = document.getElementById('reportPreviewContent');
    const modalTitle = document.getElementById('reportViewModalLabel');
    const downloadBtn = document.getElementById('downloadReportBtn');

    modalTitle.textContent = `${report.reportType} Report`;

    // Check file type to determine how to display preview
    const filePath = report.filePath;
    const fileExtension = filePath.split('.').pop().toLowerCase();

    if (['jpg', 'jpeg', 'png', 'gif'].includes(fileExtension)) {
        // Image file
        previewElement.innerHTML = `
            <img src="/api/reports/download/${report.id}" class="img-fluid" alt="Report Image">
        `;
    } else if (fileExtension === 'pdf') {
        // PDF file - embed it if browser supports it
        previewElement.innerHTML = `
            <div class="ratio ratio-16x9">
                <embed src="/api/reports/download/${report.id}" type="application/pdf">
            </div>
            <div class="mt-3">
                <p class="mb-1"><strong>Report Type:</strong> ${report.reportType}</p>
                <p class="mb-1"><strong>Doctor:</strong> ${report.doctorName || 'Not specified'}</p>
                <p class="mb-1"><strong>Date:</strong> ${new Date(report.visitDate).toLocaleDateString()}</p>
            </div>
        `;
    } else {
        // Other file types (docx, etc.)
        previewElement.innerHTML = `
            <div class="p-4 text-center">
                <i class="bi bi-file-earmark-text display-1 mb-3"></i>
                <p>This file cannot be previewed directly. Please download to view.</p>
                <div class="mt-3">
                    <p class="mb-1"><strong>Report Type:</strong> ${report.reportType}</p>
                    <p class="mb-1"><strong>Doctor:</strong> ${report.doctorName || 'Not specified'}</p>
                    <p class="mb-1"><strong>Date:</strong> ${new Date(report.visitDate).toLocaleDateString()}</p>
                </div>
            </div>
        `;
    }

    // Set download link
    downloadBtn.href = `/api/reports/download/${report.id}`;
    downloadBtn.setAttribute('download', `${report.reportType}_Report_${report.id}`);
}

// Function to display sample data for demonstration purposes
function displaySampleReports() {
    const reports = [
        {
            id: 1001,
            reportType: 'Blood Test',
            visitDate: '2025-10-15',
            uploadDate: '2025-10-15',
            status: 'Completed',
            filePath: '/uploads/health-reports/sample-blood-test.pdf'
        },
        {
            id: 1002,
            reportType: 'X-Ray',
            visitDate: '2025-09-22',
            uploadDate: '2025-09-23',
            status: 'Completed',
            filePath: '/uploads/health-reports/sample-xray.jpg'
        },
        {
            id: 1003,
            reportType: 'Physical Examination',
            visitDate: '2025-10-19',
            uploadDate: '2025-10-19',
            status: 'Pending',
            filePath: '/uploads/health-reports/sample-physical.pdf'
        }
    ];

    displayReports(reports);
}
