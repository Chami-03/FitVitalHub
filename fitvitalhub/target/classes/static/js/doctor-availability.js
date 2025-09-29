// Simple doctor availability management
document.addEventListener('DOMContentLoaded', function() {
  console.log('Doctor availability script loaded');

  // Automatically log in as a doctor if needed
  if (!localStorage.getItem('userId')) {
    localStorage.setItem('userId', '1');
    localStorage.setItem('userRole', 'DOCTOR');
  }

  // Set up flatpickr date/time pickers if available
  try {
    if (typeof flatpickr === 'function') {
      flatpickr("#appointmentDate", {
        enableTime: true,
        dateFormat: "Y-m-d H:i",
        defaultDate: "2025-09-27 09:00"
      });

      flatpickr("#endTime", {
        enableTime: true,
        dateFormat: "Y-m-d H:i",
        defaultDate: "2025-09-27 10:00"
      });

      flatpickr("#startTime", {
        enableTime: true,
        noCalendar: true,
        dateFormat: "H:i",
        defaultDate: "09:00"
      });

      flatpickr("#endTimeWeekly", {
        enableTime: true,
        noCalendar: true,
        dateFormat: "H:i",
        defaultDate: "17:00"
      });
    }
  } catch (e) {
    console.error('Error setting up date pickers:', e);
  }

  // Add single slot form submission
  const singleForm = document.getElementById('addSlotForm');
  if (singleForm) {
    singleForm.addEventListener('submit', function(e) {
      e.preventDefault();

      // Get form values
      const startDateTimeValue = document.getElementById('appointmentDate').value || '2025-09-27 09:00';
      const endDateTimeValue = document.getElementById('endTime').value || '2025-09-27 10:00';
      const notesValue = document.getElementById('slotNotes').value || '';

      // Split date and time
      let startDate, startTime, endDate, endTime;

      try {
        const startParts = startDateTimeValue.split(' ');
        const endParts = endDateTimeValue.split(' ');

        startDate = startParts[0];
        startTime = startParts[1];
        endDate = endParts[0];
        endTime = endParts[1];
      } catch (error) {
        // Fallback to defaults
        startDate = '2025-09-27';
        startTime = '09:00';
        endDate = '2025-09-27';
        endTime = '10:00';
      }

      // Create request data
      const data = {
        doctorId: localStorage.getItem('userId') || '1',
        type: 'SINGLE',
        startDate: startDate,
        startTime: startTime,
        endDate: endDate,
        endTime: endTime,
        notes: notesValue,
        isAvailable: true
      };

      console.log('Submitting single slot data:', data);

      // Send the request
      fetch('/api/doctor-availability/single', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      })
      .then(function(response) {
        if (!response.ok) {
          return response.text().then(function(text) {
            throw new Error('Server error: ' + text);
          });
        }
        return response.json();
      })
      .then(function(result) {
        console.log('Success:', result);
        showMessage('Availability slot added successfully!', 'success');
        singleForm.reset();
        loadAvailability();
      })
      .catch(function(error) {
        console.error('Error:', error);
        showMessage('Error adding availability: ' + error.message, 'danger');
      });
    });
  }

  // Add weekly pattern form submission
  const weeklyForm = document.getElementById('addWeeklyPatternForm');
  if (weeklyForm) {
    weeklyForm.addEventListener('submit', function(e) {
      e.preventDefault();

      // Get selected days
      const selectedDays = [];
      document.querySelectorAll('input[name="days"]:checked').forEach(function(checkbox) {
        selectedDays.push(checkbox.value);
      });

      if (selectedDays.length === 0) {
        showMessage('Please select at least one day of the week', 'danger');
        return;
      }

      // Get times
      const startTime = document.getElementById('startTime').value || '09:00';
      const endTime = document.getElementById('endTimeWeekly').value || '17:00';
      const notes = document.getElementById('recurringNotes')?.value || '';

      // Process each day
      let successCount = 0;
      let errorCount = 0;

      selectedDays.forEach(function(day) {
        const data = {
          doctorId: localStorage.getItem('userId') || '1',
          type: 'RECURRING',
          dayOfWeek: day,
          startTime: startTime,
          endTime: endTime,
          notes: notes,
          isAvailable: true
        };

        console.log('Submitting weekly slot data for ' + day + ':', data);

        fetch('/api/doctor-availability/recurring', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(data)
        })
        .then(function(response) {
          if (!response.ok) {
            errorCount++;
            return response.text().then(function(text) {
              console.error(`Error for ${day}:`, text);
            });
          }
          successCount++;
          return response.json();
        })
        .catch(function(error) {
          errorCount++;
          console.error(`Error for ${day}:`, error);
        })
        .finally(function() {
          if (successCount + errorCount === selectedDays.length) {
            if (successCount > 0) {
              showMessage(`Added availability for ${successCount} day(s)` +
                (errorCount > 0 ? ` (${errorCount} failed)` : ''),
                errorCount > 0 ? 'warning' : 'success');
              weeklyForm.reset();
              loadAvailability();
            } else {
              showMessage('Failed to add weekly availability', 'danger');
            }
          }
        });
      });
    });
  }

  // Load and display availability
  function loadAvailability() {
    const doctorId = localStorage.getItem('userId') || '1';
    const availabilityList = document.getElementById('availabilityList');

    if (!availabilityList) return;

    availabilityList.innerHTML = '<div class="text-center"><div class="spinner-border" role="status"></div></div>';

    fetch(`/api/doctor-availability/doctor/${doctorId}`)
      .then(response => {
        if (!response.ok) {
          throw new Error('Failed to load availability');
        }
        return response.json();
      })
      .then(data => {
        if (!data || data.length === 0) {
          availabilityList.innerHTML = '<div class="text-center text-muted py-3">No availability slots found</div>';
          return;
        }

        // Group by type
        const singleSlots = data.filter(slot => slot.type === 'SINGLE');
        const recurringSlots = data.filter(slot => slot.type === 'RECURRING');

        let html = '';

        // Add single slots
        if (singleSlots.length > 0) {
          html += '<h6 class="mt-3">Single Date Availability</h6>';
          html += '<div class="list-group mb-3">';

          singleSlots.forEach(slot => {
            html += `
              <div class="list-group-item">
                <div class="d-flex w-100 justify-content-between">
                  <h6 class="mb-1">${slot.startDate} (${slot.startTime} - ${slot.endTime})</h6>
                  <button class="btn btn-sm btn-danger delete-slot" data-id="${slot.id}">Delete</button>
                </div>
                ${slot.notes ? `<p class="mb-1 small text-muted">${slot.notes}</p>` : ''}
              </div>
            `;
          });

          html += '</div>';
        }

        // Add recurring slots
        if (recurringSlots.length > 0) {
          html += '<h6 class="mt-3">Weekly Recurring Availability</h6>';
          html += '<div class="list-group">';

          recurringSlots.forEach(slot => {
            html += `
              <div class="list-group-item">
                <div class="d-flex w-100 justify-content-between">
                  <h6 class="mb-1">${slot.dayOfWeek} (${slot.startTime} - ${slot.endTime})</h6>
                  <button class="btn btn-sm btn-danger delete-slot" data-id="${slot.id}">Delete</button>
                </div>
                ${slot.notes ? `<p class="mb-1 small text-muted">${slot.notes}</p>` : ''}
              </div>
            `;
          });

          html += '</div>';
        }

        availabilityList.innerHTML = html;

        // Add delete event listeners
        document.querySelectorAll('.delete-slot').forEach(button => {
          button.addEventListener('click', function() {
            const slotId = this.getAttribute('data-id');
            if (confirm('Are you sure you want to delete this availability slot?')) {
              deleteAvailabilitySlot(slotId);
            }
          });
        });
      })
      .catch(error => {
        console.error('Error loading availability:', error);
        availabilityList.innerHTML = `<div class="alert alert-danger">Error loading availability</div>`;
      });
  }

  // Delete a slot
  function deleteAvailabilitySlot(slotId) {
    fetch(`/api/doctor-availability/${slotId}`, {
      method: 'DELETE'
    })
    .then(response => {
      if (!response.ok) {
        throw new Error('Failed to delete');
      }
      showMessage('Slot deleted successfully', 'success');
      loadAvailability();
    })
    .catch(error => {
      console.error('Delete error:', error);
      showMessage('Error deleting slot', 'danger');
    });
  }

  // Display a message
  function showMessage(message, type) {
    const statusDiv = document.getElementById('status-message');
    if (!statusDiv) return;

    statusDiv.innerHTML = `
      <div class="alert alert-${type} alert-dismissible fade show">
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
      </div>
    `;

    // Auto-dismiss after 5 seconds
    setTimeout(() => {
      const alert = statusDiv.querySelector('.alert');
      if (alert) {
        try {
          const bsAlert = new bootstrap.Alert(alert);
          bsAlert.close();
        } catch (error) {
          alert.remove();
        }
      }
    }, 5000);
  }

  // Load initial availability
  loadAvailability();

  // Add refresh button handler
  const refreshBtn = document.getElementById('refreshAvailability');
  if (refreshBtn) {
    refreshBtn.addEventListener('click', loadAvailability);
  }
});
