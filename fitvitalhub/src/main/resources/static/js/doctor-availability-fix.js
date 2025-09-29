document.addEventListener('DOMContentLoaded', function() {
    // Check if the event handler has already been attached
    if (window.availabilityHandlerAttached) {
        console.log('Availability handler already attached, skipping duplicate initialization');
        return;
    }

    // Mark as attached to prevent duplicate handlers
    window.availabilityHandlerAttached = true;

    // Find the button that adds availability slots
    var addButton = document.querySelector('button[type="submit"], button.btn-primary');

    if (addButton) {
        // Replace click event with our own handler
        addButton.addEventListener('click', function(e) {
            e.preventDefault();

            // Get the form data
            var startDateTime = document.getElementById('appointmentDate').value;
            var endDateTime = document.getElementById('endTime').value;
            var notes = document.getElementById('slotNotes').value || '';

            // Format dates and times
            var startParts = startDateTime.split(' ');
            var endParts = endDateTime.split(' ');

            if (startParts.length < 2) {
                startParts = ["2025-09-27", "09:00"]; // Default values
            }
            if (endParts.length < 2) {
                endParts = ["2025-09-27", "10:00"]; // Default values
            }

            // Create the data object
            var data = {
                "doctorId": "1", // Using string instead of number
                "type": "SINGLE",
                "startDate": startParts[0],
                "startTime": startParts[1],
                "endDate": endParts[0],
                "endTime": endParts[1],
                "notes": notes,
                "isAvailable": true
            };

            console.log("Sending data:", data);

            // Use XMLHttpRequest for better error handling
            var xhr = new XMLHttpRequest();
            xhr.open('POST', '/api/doctor-availability/single');
            xhr.setRequestHeader('Content-Type', 'application/json');

            xhr.onreadystatechange = function() {
                if (xhr.readyState === 4) {
                    try {
                        console.log("Raw response:", xhr.responseText);

                        if (xhr.status >= 200 && xhr.status < 300) {
                            var response = JSON.parse(xhr.responseText);
                            showMessage("Availability slot added successfully!", "success");
                            console.log("Success:", response);

                            // Reset form
                            document.getElementById('slotNotes').value = '';
                        } else {
                            showMessage("Error adding availability. Status: " + xhr.status, "danger");
                            console.error("Error response:", xhr.responseText);
                        }
                    } catch (e) {
                        showMessage("Error processing response: " + e.message, "danger");
                        console.error("Error parsing:", e);
                    }
                }
            };

            xhr.send(JSON.stringify(data));
        });
    }

    // Helper function to show messages
    function showMessage(message, type) {
        var statusDiv = document.getElementById('status-message');
        if (!statusDiv) {
            statusDiv = document.createElement('div');
            statusDiv.id = 'status-message';
            document.querySelector('.content').prepend(statusDiv);
        }

        statusDiv.innerHTML = '<div class="alert alert-' + type + ' alert-dismissible fade show">' +
                             message +
                             '<button type="button" class="btn-close" data-bs-dismiss="alert"></button>' +
                             '</div>';
    }
});
