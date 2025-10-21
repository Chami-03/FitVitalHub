/**
 * FitVital Hub System Reports
 * This script handles fetching and displaying system statistics for administrators
 */

document.addEventListener('DOMContentLoaded', function() {
    // Initialize all charts and load data
    initializeDashboard();

    // Add event listener for period change
    document.getElementById('reportPeriod').addEventListener('change', function() {
        refreshDashboard(this.value);
    });

    // Add event listener for export button
    document.getElementById('exportReportBtn').addEventListener('click', function() {
        exportReport();
    });
});

/**
 * Initialize all dashboard components
 */
function initializeDashboard() {
    const currentPeriod = document.getElementById('reportPeriod').value;
    loadUserStatistics(currentPeriod);
    loadAppointmentStatistics(currentPeriod);
    loadSystemUtilization(currentPeriod);
    loadMaintenanceData();
}

/**
 * Refresh all dashboard data based on selected time period
 */
function refreshDashboard(period) {
    loadUserStatistics(period);
    loadAppointmentStatistics(period);
    loadSystemUtilization(period);
    // Maintenance data doesn't need period filtering
}

/**
 * Load user statistics from the server and update UI
 */
function loadUserStatistics(period) {
    // In a real implementation, this would be an API call
    // Simulating API call with a timeout
    showLoading('totalUsers', 'totalPatients', 'totalDoctors', 'totalStaff');

    fetch(`/api/system-reports/users?period=${period}`)
        .then(response => {
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            return response.json();
        })
        .then(data => {
            // Update user statistics
            document.getElementById('totalUsers').textContent = data.totalUsers;
            document.getElementById('totalPatients').textContent = data.patients;
            document.getElementById('totalDoctors').textContent = data.doctors;
            document.getElementById('totalStaff').textContent = data.staff;

            // Update growth trends
            updateGrowthTrend('usersTrend', 'usersGrowth', data.growthRate);
            updateGrowthTrend('patientsTrend', data.patientGrowthRate);
            updateGrowthTrend('doctorsTrend', data.doctorGrowthRate);
            updateGrowthTrend('staffTrend', data.staffGrowthRate);

            // Initialize user growth chart
            initUserGrowthChart(data.historicalData);
        })
        .catch(error => {
            console.error('Error loading user statistics:', error);
            // If API fails, load mock data for demonstration
            loadMockUserData(period);
        });
}

/**
 * Load appointment statistics from the server and update UI
 */
function loadAppointmentStatistics(period) {
    // In a real implementation, this would be an API call
    // Simulating API call with a timeout
    showLoading('totalAppointments', 'appointmentCompletionRate');

    fetch(`/api/system-reports/appointments?period=${period}`)
        .then(response => {
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            return response.json();
        })
        .then(data => {
            // Update appointment statistics
            document.getElementById('totalAppointments').textContent = data.total;
            document.getElementById('appointmentCompletionRate').textContent = data.completionRate + '%';

            // Initialize appointment chart
            initAppointmentChart(data.historicalData);
        })
        .catch(error => {
            console.error('Error loading appointment statistics:', error);
            // If API fails, load mock data for demonstration
            loadMockAppointmentData(period);
        });
}

/**
 * Load system utilization data from the server and update UI
 */
function loadSystemUtilization(period) {
    // In a real implementation, this would be an API call
    // Simulating API call with a timeout
    showLoading('activeUsersToday', 'peakUsageTime');

    fetch(`/api/system-reports/utilization?period=${period}`)
        .then(response => {
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            return response.json();
        })
        .then(data => {
            // Update system utilization statistics
            document.getElementById('activeUsersToday').textContent = data.activeUsers;
            document.getElementById('peakUsageTime').textContent = data.peakTime;

            // Initialize usage chart
            initUsageChart(data.hourlyUsage);
        })
        .catch(error => {
            console.error('Error loading system utilization:', error);
            // If API fails, load mock data for demonstration
            loadMockUtilizationData(period);
        });
}

/**
 * Load maintenance data from the server and update UI
 */
function loadMaintenanceData() {
    // In a real implementation, this would be an API call
    // Simulating API call with a timeout
    showLoading('maintenanceTasks', 'maintenanceInProgress', 'systemUptime');
    document.getElementById('maintenanceTable').innerHTML = '<tr><td colspan="5" class="text-center">Loading maintenance data...</td></tr>';

    fetch('/api/system-reports/maintenance')
        .then(response => {
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            return response.json();
        })
        .then(data => {
            // Update maintenance statistics
            document.getElementById('maintenanceTasks').textContent = data.totalTasks;
            document.getElementById('maintenanceInProgress').textContent = data.inProgress;
            document.getElementById('systemUptime').textContent = data.uptime;

            // Update maintenance table
            updateMaintenanceTable(data.tasks);
        })
        .catch(error => {
            console.error('Error loading maintenance data:', error);
            // If API fails, load mock data for demonstration
            loadMockMaintenanceData();
        });
}

/**
 * Update maintenance tasks table
 */
function updateMaintenanceTable(tasks) {
    if (!tasks || tasks.length === 0) {
        document.getElementById('maintenanceTable').innerHTML = '<tr><td colspan="5" class="text-center">No maintenance tasks found</td></tr>';
        return;
    }

    let tableContent = '';
    tasks.forEach(task => {
        tableContent += `
            <tr class="${task.status === 'In Progress' ? 'table-warning maintenance-card' : ''}">
                <td>${task.name}</td>
                <td>
                    <span class="badge ${getStatusBadgeClass(task.status)}">${task.status}</span>
                </td>
                <td>${task.assignee}</td>
                <td>${task.targetDate}</td>
                <td>
                    <div class="progress" style="height: 10px;">
                        <div class="progress-bar ${getProgressBarClass(task.status)}" role="progressbar" 
                             style="width: ${task.progress}%;" aria-valuenow="${task.progress}" 
                             aria-valuemin="0" aria-valuemax="100"></div>
                    </div>
                </td>
            </tr>
        `;
    });

    document.getElementById('maintenanceTable').innerHTML = tableContent;
}

/**
 * Initialize user growth chart
 */
function initUserGrowthChart(data) {
    const ctx = document.getElementById('userGrowthChart').getContext('2d');

    // Destroy previous chart instance if it exists
    if (window.userGrowthChart instanceof Chart) {
        window.userGrowthChart.destroy();
    }

    window.userGrowthChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: data.labels,
            datasets: [
                {
                    label: 'Patients',
                    data: data.patients,
                    borderColor: 'rgba(33, 150, 243, 1)',
                    backgroundColor: 'rgba(33, 150, 243, 0.1)',
                    borderWidth: 2,
                    tension: 0.3,
                    fill: true
                },
                {
                    label: 'Doctors',
                    data: data.doctors,
                    borderColor: 'rgba(76, 175, 80, 1)',
                    backgroundColor: 'rgba(76, 175, 80, 0.1)',
                    borderWidth: 2,
                    tension: 0.3,
                    fill: true
                },
                {
                    label: 'Staff',
                    data: data.staff,
                    borderColor: 'rgba(255, 193, 7, 1)',
                    backgroundColor: 'rgba(255, 193, 7, 0.1)',
                    borderWidth: 2,
                    tension: 0.3,
                    fill: true
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                },
                tooltip: {
                    mode: 'index',
                    intersect: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        precision: 0
                    }
                }
            }
        }
    });
}

/**
 * Initialize appointment chart
 */
function initAppointmentChart(data) {
    const ctx = document.getElementById('appointmentChart').getContext('2d');

    // Destroy previous chart instance if it exists
    if (window.appointmentChart instanceof Chart) {
        window.appointmentChart.destroy();
    }

    window.appointmentChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: data.labels,
            datasets: [
                {
                    label: 'Scheduled',
                    data: data.scheduled,
                    backgroundColor: 'rgba(33, 150, 243, 0.7)',
                    borderWidth: 1
                },
                {
                    label: 'Completed',
                    data: data.completed,
                    backgroundColor: 'rgba(76, 175, 80, 0.7)',
                    borderWidth: 1
                },
                {
                    label: 'Canceled',
                    data: data.canceled,
                    backgroundColor: 'rgba(244, 67, 54, 0.7)',
                    borderWidth: 1
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                },
                tooltip: {
                    mode: 'index',
                    intersect: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        precision: 0
                    }
                }
            }
        }
    });
}

/**
 * Initialize system usage chart
 */
function initUsageChart(data) {
    const ctx = document.getElementById('usageChart').getContext('2d');

    // Destroy previous chart instance if it exists
    if (window.usageChart instanceof Chart) {
        window.usageChart.destroy();
    }

    window.usageChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: data.labels,
            datasets: [{
                label: 'Active Users',
                data: data.values,
                borderColor: 'rgba(33, 150, 243, 1)',
                backgroundColor: 'rgba(33, 150, 243, 0.1)',
                borderWidth: 2,
                tension: 0.4,
                fill: true,
                pointRadius: 3,
                pointHoverRadius: 5
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    mode: 'index',
                    intersect: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        precision: 0
                    }
                }
            }
        }
    });
}

/**
 * Update growth trend display
 */
function updateGrowthTrend(elementId, valueIdOrGrowthRate, growthRateOptional) {
    const element = document.getElementById(elementId);
    if (!element) return;

    // Handle both function signatures:
    // 1. updateGrowthTrend(elementId, valueId, growthRate) - for total users
    // 2. updateGrowthTrend(elementId, growthRate) - for patients, doctors, staff

    let growthRate, valueId;

    if (growthRateOptional !== undefined) {
        // Case 1: three parameters were provided
        valueId = valueIdOrGrowthRate;
        growthRate = growthRateOptional;
    } else {
        // Case 2: only two parameters were provided
        valueId = null;
        growthRate = valueIdOrGrowthRate;
    }

    // Update value if we have a separate value element
    if (valueId) {
        document.getElementById(valueId).textContent = Math.abs(growthRate).toFixed(1);
    }

    // Update trend display
    if (growthRate > 0) {
        element.className = 'report-trend trend-up';
        element.innerHTML = `<i class="bi bi-arrow-up"></i> ${valueId ? '' : Math.abs(growthRate).toFixed(1) + '% from previous period'}`;
    } else if (growthRate < 0) {
        element.className = 'report-trend trend-down';
        element.innerHTML = `<i class="bi bi-arrow-down"></i> ${valueId ? '' : Math.abs(growthRate).toFixed(1) + '% from previous period'}`;
    } else {
        element.className = 'report-trend';
        element.innerHTML = `<i class="bi bi-dash"></i> ${valueId ? '' : 'No change from previous period'}`;
    }
}

/**
 * Get appropriate badge class for task status
 */
function getStatusBadgeClass(status) {
    switch (status) {
        case 'Completed':
            return 'bg-success';
        case 'In Progress':
            return 'bg-warning text-dark';
        case 'Planned':
            return 'bg-info text-dark';
        case 'Delayed':
            return 'bg-danger';
        default:
            return 'bg-secondary';
    }
}

/**
 * Get appropriate progress bar class for task status
 */
function getProgressBarClass(status) {
    switch (status) {
        case 'Completed':
            return 'bg-success';
        case 'In Progress':
            return 'bg-warning';
        case 'Planned':
            return 'bg-info';
        case 'Delayed':
            return 'bg-danger';
        default:
            return 'bg-secondary';
    }
}

/**
 * Show loading placeholder for specified element IDs
 */
function showLoading(...elementIds) {
    elementIds.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = '--';
        }
    });
}

/**
 * Export the current report as a PDF file
 */
function exportReport() {
    // Get the current date and selected period
    const currentDate = new Date();
    const formattedDate = currentDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    const currentTime = currentDate.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
    });
    const period = document.getElementById('reportPeriod').value;

    // Gather report data
    const reportData = {
        date: `${formattedDate} at ${currentTime}`,
        period: getPeriodLabel(period),
        users: {
            total: document.getElementById('totalUsers').textContent,
            patients: document.getElementById('totalPatients').textContent,
            doctors: document.getElementById('totalDoctors').textContent,
            staff: document.getElementById('totalStaff').textContent
        },
        appointments: {
            total: document.getElementById('totalAppointments')?.textContent || 'N/A',
            completionRate: document.getElementById('appointmentCompletionRate')?.textContent || 'N/A'
        },
        utilization: {
            activeUsers: document.getElementById('activeUsersToday')?.textContent || 'N/A',
            peakTime: document.getElementById('peakUsageTime')?.textContent || 'N/A'
        },
        maintenance: {
            totalTasks: document.getElementById('maintenanceTasks')?.textContent || 'N/A',
            inProgress: document.getElementById('maintenanceInProgress')?.textContent || 'N/A',
            uptime: document.getElementById('systemUptime')?.textContent || 'N/A'
        }
    };

    // Create a new window/tab for the printable report
    const printWindow = window.open('', '_blank');

    // Generate report content
    printWindow.document.write(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>FitVital Hub - System Report (${reportData.date})</title>
            <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
            <style>
                body { 
                    font-family: Arial, sans-serif; 
                    padding: 20px;
                    line-height: 1.6;
                }
                .report-header {
                    text-align: center;
                    margin-bottom: 30px;
                    padding-bottom: 20px;
                    border-bottom: 2px solid #2196F3;
                }
                .report-title {
                    color: #2196F3;
                    font-size: 24px;
                    margin-bottom: 5px;
                }
                .report-subtitle {
                    color: #666;
                    font-size: 14px;
                }
                .report-timestamp {
                    color: #888;
                    font-size: 12px;
                    margin-top: 10px;
                }
                .section {
                    margin-bottom: 30px;
                }
                .section-title {
                    color: #2196F3;
                    border-bottom: 1px solid #ddd;
                    padding-bottom: 5px;
                    margin-bottom: 15px;
                }
                .stat-box {
                    border: 1px solid #eee;
                    border-radius: 5px;
                    padding: 15px;
                    margin-bottom: 15px;
                    background-color: #f9f9f9;
                }
                .stat-title {
                    font-size: 14px;
                    color: #555;
                    margin-bottom: 5px;
                }
                .stat-value {
                    font-size: 24px;
                    font-weight: bold;
                    color: #333;
                }
                .trend-up {
                    color: #28a745;
                }
                .trend-down {
                    color: #dc3545;
                }
                table {
                    width: 100%;
                    border-collapse: collapse;
                    margin-bottom: 20px;
                }
                th, td {
                    padding: 10px;
                    border: 1px solid #ddd;
                    text-align: left;
                }
                th {
                    background-color: #f2f2f2;
                }
                .footer {
                    margin-top: 50px;
                    text-align: center;
                    font-size: 12px;
                    color: #888;
                    border-top: 1px solid #eee;
                    padding-top: 20px;
                }
                @media print {
                    .no-print {
                        display: none;
                    }
                    body {
                        padding: 0;
                        margin: 0;
                    }
                    .page-break {
                        page-break-before: always;
                    }
                }
            </style>
        </head>
        <body>
            <div class="container">
                <!-- Report Header -->
                <div class="report-header">
                    <h1 class="report-title">FitVital Hub System Report</h1>
                    <div class="report-subtitle">Administrative System Statistics Overview</div>
                    <div class="report-timestamp">Generated on ${reportData.date}</div>
                    <div class="report-subtitle">Report Period: ${reportData.period}</div>
                </div>
                
                <!-- User Statistics Section -->
                <div class="section">
                    <h2 class="section-title">User Statistics</h2>
                    <div class="row">
                        <div class="col-md-3">
                            <div class="stat-box">
                                <div class="stat-title">Total Users</div>
                                <div class="stat-value">${reportData.users.total}</div>
                            </div>
                        </div>
                        <div class="col-md-3">
                            <div class="stat-box">
                                <div class="stat-title">Patients</div>
                                <div class="stat-value">${reportData.users.patients}</div>
                            </div>
                        </div>
                        <div class="col-md-3">
                            <div class="stat-box">
                                <div class="stat-title">Doctors</div>
                                <div class="stat-value">${reportData.users.doctors}</div>
                            </div>
                        </div>
                        <div class="col-md-3">
                            <div class="stat-box">
                                <div class="stat-title">Staff</div>
                                <div class="stat-value">${reportData.users.staff}</div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <!-- Appointment Statistics Section -->
                <div class="section">
                    <h2 class="section-title">Appointment Statistics</h2>
                    <div class="row">
                        <div class="col-md-6">
                            <div class="stat-box">
                                <div class="stat-title">Total Appointments</div>
                                <div class="stat-value">${reportData.appointments.total}</div>
                            </div>
                        </div>
                        <div class="col-md-6">
                            <div class="stat-box">
                                <div class="stat-title">Completion Rate</div>
                                <div class="stat-value">${reportData.appointments.completionRate}</div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <!-- System Utilization Section -->
                <div class="section">
                    <h2 class="section-title">System Utilization</h2>
                    <div class="row">
                        <div class="col-md-6">
                            <div class="stat-box">
                                <div class="stat-title">Active Users Today</div>
                                <div class="stat-value">${reportData.utilization.activeUsers}</div>
                            </div>
                        </div>
                        <div class="col-md-6">
                            <div class="stat-box">
                                <div class="stat-title">Peak Usage Time</div>
                                <div class="stat-value">${reportData.utilization.peakTime}</div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <!-- System Maintenance Section -->
                <div class="section">
                    <h2 class="section-title">System Maintenance</h2>
                    <div class="row">
                        <div class="col-md-4">
                            <div class="stat-box">
                                <div class="stat-title">Total Tasks</div>
                                <div class="stat-value">${reportData.maintenance.totalTasks}</div>
                            </div>
                        </div>
                        <div class="col-md-4">
                            <div class="stat-box">
                                <div class="stat-title">In Progress</div>
                                <div class="stat-value">${reportData.maintenance.inProgress}</div>
                            </div>
                        </div>
                        <div class="col-md-4">
                            <div class="stat-box">
                                <div class="stat-title">System Uptime</div>
                                <div class="stat-value">${reportData.maintenance.uptime}</div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <!-- Export Chart Images Here (if available) -->
                <div class="section">
                    <h2 class="section-title">Report Charts</h2>
                    <p>The charts from the interactive dashboard are not included in this exported version. Please refer to the online dashboard for visual data representations.</p>
                </div>
                
                <div class="footer">
                    <p>FitVital Hub &copy; 2025. This report is confidential and intended for authorized administrative use only.</p>
                </div>
                
                <!-- Print Controls -->
                <div class="text-center mt-4 no-print">
                    <button class="btn btn-primary" onclick="window.print()">Print Report</button>
                    <button class="btn btn-secondary ms-2" onclick="exportAsPDF()">Save as PDF</button>
                    <button class="btn btn-secondary ms-2" onclick="window.close()">Close</button>
                </div>
                
                <script>
                    function exportAsPDF() {
                        // Hide buttons before printing to PDF
                        const buttons = document.querySelectorAll('.no-print');
                        buttons.forEach(button => button.style.display = 'none');
                        
                        // Use browser's print functionality with PDF destination
                        window.print();
                        
                        // Show buttons again after printing
                        setTimeout(() => {
                            buttons.forEach(button => button.style.display = 'block');
                        }, 1000);
                    }
                </script>
            </div>
        </body>
        </html>
    `);

    printWindow.document.close();
}

/**
 * Get a human-readable label for the selected time period
 */
function getPeriodLabel(period) {
    switch(period) {
        case 'today': return 'Today';
        case 'week': return 'Last 7 Days';
        case 'month': return 'Last 30 Days';
        case 'quarter': return 'Last 90 Days';
        case 'year': return 'Last 365 Days';
        default: return 'Custom Period';
    }
}

/**
 * Load mock user data for demonstration
 */
function loadMockUserData(period) {
    const mockData = {
        totalUsers: 78,
        patients: 52,
        doctors: 8,
        staff: 18,
        growthRate: 5.2,
        patientGrowthRate: 7.8,
        doctorGrowthRate: 0,
        staffGrowthRate: 2.5,
        historicalData: {
            labels: getHistoricalLabels(period),
            patients: generateRandomData(getHistoricalLabels(period).length, 40, 52),
            doctors: generateRandomData(getHistoricalLabels(period).length, 8, 8),
            staff: generateRandomData(getHistoricalLabels(period).length, 15, 18)
        }
    };

    document.getElementById('totalUsers').textContent = mockData.totalUsers;
    document.getElementById('totalPatients').textContent = mockData.patients;
    document.getElementById('totalDoctors').textContent = mockData.doctors;
    document.getElementById('totalStaff').textContent = mockData.staff;

    updateGrowthTrend('usersTrend', 'usersGrowth', mockData.growthRate);
    updateGrowthTrend('patientsTrend', null, mockData.patientGrowthRate);
    updateGrowthTrend('doctorsTrend', null, mockData.doctorGrowthRate);
    updateGrowthTrend('staffTrend', null, mockData.staffGrowthRate);

    initUserGrowthChart(mockData.historicalData);
}

/**
 * Load mock appointment data for demonstration
 */
function loadMockAppointmentData(period) {
    const labels = getHistoricalLabels(period);
    const mockData = {
        total: 173,
        completionRate: 84,
        historicalData: {
            labels: labels,
            scheduled: generateRandomData(labels.length, 20, 30),
            completed: generateRandomData(labels.length, 15, 25),
            canceled: generateRandomData(labels.length, 1, 5)
        }
    };

    document.getElementById('totalAppointments').textContent = mockData.total;
    document.getElementById('appointmentCompletionRate').textContent = mockData.completionRate + '%';

    initAppointmentChart(mockData.historicalData);
}

/**
 * Load mock utilization data for demonstration
 */
function loadMockUtilizationData(period) {
    const mockData = {
        activeUsers: 37,
        peakTime: '10-11 AM',
        hourlyUsage: {
            labels: ['8AM', '9AM', '10AM', '11AM', '12PM', '1PM', '2PM', '3PM', '4PM', '5PM'],
            values: [12, 18, 37, 32, 26, 21, 28, 29, 31, 15]
        }
    };

    document.getElementById('activeUsersToday').textContent = mockData.activeUsers;
    document.getElementById('peakUsageTime').textContent = mockData.peakTime;

    initUsageChart(mockData.hourlyUsage);
}

/**
 * Load mock maintenance data for demonstration
 */
function loadMockMaintenanceData() {
    const currentDate = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(currentDate.getDate() + 1);
    const nextWeek = new Date();
    nextWeek.setDate(currentDate.getDate() + 7);

    const formatDate = (date) => {
        return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    };

    const mockData = {
        totalTasks: 6,
        inProgress: 2,
        uptime: '99.8%',
        tasks: [
            {
                name: 'Database Optimization',
                status: 'In Progress',
                assignee: 'System Admin',
                targetDate: formatDate(tomorrow),
                progress: 70
            },
            {
                name: 'Security Update',
                status: 'In Progress',
                assignee: 'IT Security Team',
                targetDate: formatDate(tomorrow),
                progress: 50
            },
            {
                name: 'Backup System Upgrade',
                status: 'Planned',
                assignee: 'Database Team',
                targetDate: formatDate(nextWeek),
                progress: 0
            },
            {
                name: 'Performance Monitoring Setup',
                status: 'Completed',
                assignee: 'System Admin',
                targetDate: formatDate(currentDate),
                progress: 100
            },
            {
                name: 'User Interface Improvements',
                status: 'Planned',
                assignee: 'UI/UX Team',
                targetDate: formatDate(nextWeek),
                progress: 20
            },
            {
                name: 'SSL Certificate Renewal',
                status: 'Delayed',
                assignee: 'IT Security Team',
                targetDate: formatDate(currentDate),
                progress: 10
            }
        ]
    };

    document.getElementById('maintenanceTasks').textContent = mockData.totalTasks;
    document.getElementById('maintenanceInProgress').textContent = mockData.inProgress;
    document.getElementById('systemUptime').textContent = mockData.uptime;

    updateMaintenanceTable(mockData.tasks);
}

/**
 * Generate historical labels based on period
 */
function getHistoricalLabels(period) {
    const labels = [];
    const today = new Date();
    let format = { month: 'short', day: 'numeric' };
    let days = 7;

    switch (period) {
        case 'today':
            return ['8AM', '10AM', '12PM', '2PM', '4PM', 'Now'];
        case 'month':
            days = 30;
            break;
        case 'quarter':
            days = 90;
            format = { month: 'short' };
            break;
        case 'year':
            days = 12;
            format = { month: 'short' };
            // For year, we'll do months instead of days
            for (let i = 11; i >= 0; i--) {
                const date = new Date();
                date.setMonth(today.getMonth() - i);
                labels.push(date.toLocaleDateString('en-US', format));
            }
            return labels;
        default:
            days = 7; // week
            break;
    }

    if (period !== 'year') {
        for (let i = days - 1; i >= 0; i--) {
            const date = new Date();
            date.setDate(today.getDate() - i);
            labels.push(date.toLocaleDateString('en-US', format));
        }
    }

    return labels;
}

/**
 * Generate random data points
 */
function generateRandomData(count, min, max) {
    const result = [];
    let current = min;

    for (let i = 0; i < count; i++) {
        const change = Math.floor(Math.random() * 5) - 2; // Random number between -2 and 2
        current = Math.max(min, Math.min(max, current + change));
        result.push(current);
    }

    return result;
}
