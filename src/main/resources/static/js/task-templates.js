/**
 * Task templates functionality for the staff scheduling system
 */

// Sample task templates with descriptions
const taskTemplates = [
    {
        name: 'Patient Check-ups',
        description: 'Conduct routine check-ups for patients in assigned ward.'
    },
    {
        name: 'Equipment Inventory',
        description: 'Complete inventory check of medical equipment in the facility.'
    },
    {
        name: 'System Maintenance',
        description: 'Perform routine maintenance on database and clinical systems.'
    },
    {
        name: 'Update Patient Records',
        description: 'Update contact information and medical records for recent patients.'
    },
    {
        name: 'Training Session',
        description: 'Attend or conduct staff training session on new protocols.'
    },
    {
        name: 'Lab Results Review',
        description: 'Review and organize lab results for assigned patients.'
    },
    {
        name: 'Supply Restocking',
        description: 'Restock medical supplies and equipment in designated areas.'
    },
    {
        name: 'Patient Consultation',
        description: 'Conduct consultation sessions with patients regarding their treatment plan.'
    },
    {
        name: 'Administrative Meeting',
        description: 'Attend scheduled administrative meeting to discuss facility operations.'
    },
    {
        name: 'Health Education Session',
        description: 'Conduct health education session for patients or staff members.'
    }
];

document.addEventListener('DOMContentLoaded', function() {
    // Initialize the task template dropdown
    initTaskTemplateDropdown();

    // Initialize the task name dropdown
    initTaskNameDropdown();

    // Event listener for task template selection
    document.getElementById('taskTemplateSelect').addEventListener('change', function() {
        const selectedTaskIndex = this.value;
        if (selectedTaskIndex !== '') {
            // Get the selected task template
            const selectedTask = taskTemplates[selectedTaskIndex];

            // Update the task name dropdown
            const taskNameSelect = document.getElementById('taskName');
            // Find the option with the matching text and select it
            Array.from(taskNameSelect.options).forEach(option => {
                if (option.text === selectedTask.name) {
                    option.selected = true;
                }
            });

            // Set the description field
            document.getElementById('taskDescription').value = selectedTask.description;

            // Focus on the start date field after populating the form
            document.getElementById('startDate').focus();
        }
    });

    // Event listener for task name selection
    document.getElementById('taskName').addEventListener('change', function() {
        const selectedTaskName = this.options[this.selectedIndex].text;

        // Find matching task template and set description
        const matchingTask = taskTemplates.find(task => task.name === selectedTaskName);
        if (matchingTask) {
            document.getElementById('taskDescription').value = matchingTask.description;
        }
    });
});

/**
 * Initialize the task template dropdown with options
 */
function initTaskTemplateDropdown() {
    const dropdown = document.getElementById('taskTemplateSelect');

    // Clear any existing options
    dropdown.innerHTML = '';

    // Add default option
    const defaultOption = document.createElement('option');
    defaultOption.value = '';
    defaultOption.text = 'Select a task template...';
    defaultOption.selected = true;
    dropdown.appendChild(defaultOption);

    // Add task templates
    taskTemplates.forEach((task, index) => {
        const option = document.createElement('option');
        option.value = index;
        option.text = task.name;
        dropdown.appendChild(option);
    });
}

/**
 * Initialize the task name dropdown with task options
 */
function initTaskNameDropdown() {
    const dropdown = document.getElementById('taskName');

    // Clear any existing options
    dropdown.innerHTML = '';

    // Add default option
    const defaultOption = document.createElement('option');
    defaultOption.value = '';
    defaultOption.text = 'Select a task name...';
    defaultOption.selected = true;
    defaultOption.disabled = true;
    dropdown.appendChild(defaultOption);

    // Add task names
    taskTemplates.forEach((task, index) => {
        const option = document.createElement('option');
        option.value = task.name;
        option.text = task.name;
        dropdown.appendChild(option);
    });
}
