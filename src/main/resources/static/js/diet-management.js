document.addEventListener('DOMContentLoaded', function() {
    console.log('Diet management script loaded');

    // Load patients list when the page loads
    loadPatientsList();

    // Load default diet plans for demo/development
    loadDefaultDietPlans();

    // Add event listener for the form submission
    const newDietPlanForm = document.getElementById('newDietPlanForm');
    if (newDietPlanForm) {
        newDietPlanForm.addEventListener('submit', function(e) {
            e.preventDefault();
            saveDietPlan();
        });
    }

    // Add event listener for adding new meals
    const addMealBtn = document.getElementById('addMealBtn');
    if (addMealBtn) {
        addMealBtn.addEventListener('click', function() {
            addNewMealItem();
        });
    }

    // Add event listeners for template buttons
    setupTemplateButtonListeners();

    // Add event listener for the save template button
    const saveTemplateBtn = document.getElementById('saveTemplateBtn');
    if (saveTemplateBtn) {
        saveTemplateBtn.addEventListener('click', function() {
            saveTemplate();
        });
    }

    // Add event listener for adding template meal
    const addTemplateMealBtn = document.getElementById('addTemplateMealBtn');
    if (addTemplateMealBtn) {
        addTemplateMealBtn.addEventListener('click', function() {
            addTemplateMeal();
        });
    }

    // Add event listener for adding feature
    const addFeatureBtn = document.getElementById('addFeatureBtn');
    if (addFeatureBtn) {
        addFeatureBtn.addEventListener('click', function() {
            addFeature();
        });
    }
});

// Function to load patients list from the database
function loadPatientsList() {
    fetch('/api/patients')
        .then(response => response.json())
        .then(patients => {
            const patientSelect = document.getElementById('patientSelect');
            if (!patientSelect) return;

            // Clear existing options except the first one
            while (patientSelect.options.length > 1) {
                patientSelect.remove(1);
            }

            // Add patients to dropdown
            patients.forEach(patient => {
                const option = document.createElement('option');
                option.value = patient.id;
                option.textContent = `${patient.fullName || patient.firstName + ' ' + patient.lastName} (ID: ${patient.id})`;
                patientSelect.appendChild(option);
            });
        })
        .catch(error => {
            console.error('Error fetching patients:', error);

            // For demo/development: Add mock patients if API fails
            const mockPatients = [
                { id: 1, fullName: 'John Smith', height: 180, weight: 75, age: 35 },
                { id: 2, fullName: 'Emily Johnson', height: 165, weight: 60, age: 28 },
                { id: 3, fullName: 'Michael Chen', height: 175, weight: 70, age: 42 },
                { id: 4, fullName: 'Sarah Williams', height: 163, weight: 55, age: 31 },
                { id: 5, fullName: 'Robert Garcia', height: 182, weight: 85, age: 39 }
            ];

            const patientSelect = document.getElementById('patientSelect');
            if (patientSelect) {
                mockPatients.forEach(patient => {
                    const option = document.createElement('option');
                    option.value = patient.id;
                    option.textContent = `${patient.fullName} (ID: ${patient.id})`;
                    patientSelect.appendChild(option);
                });
            }
        });
}

// Function to load diet plans from the database
function loadDefaultDietPlans() {
    const dietPlansList = document.getElementById('dietPlansList');
    if (!dietPlansList) return;

    // Show loading spinner
    const loadingPlans = document.getElementById('loadingPlans');
    if (loadingPlans) {
        loadingPlans.style.display = 'block';
    }

    // Fetch diet plans from the database
    fetch('/api/dietplans')
        .then(response => {
            if (!response.ok) {
                throw new Error('Failed to load diet plans');
            }
            return response.json();
        })
        .then(plans => {
            // Hide loading spinner
            if (loadingPlans) {
                loadingPlans.style.display = 'none';
            }

            // Process the plans for display
            const processedPlans = plans.map(plan => {
                // Parse the planDetails JSON
                let planDetails;
                try {
                    planDetails = JSON.parse(plan.planDetails);
                } catch (e) {
                    console.error('Error parsing plan details:', e);
                    planDetails = {};
                }

                // Return a combined object with entity properties and parsed details
                return {
                    id: plan.id,
                    name: planDetails.name || 'Unnamed Plan',
                    patient: {
                        id: plan.patient.id,
                        fullName: plan.patient.fullName || 'Unknown Patient'
                    },
                    startDate: planDetails.startDate || plan.assignedDate,
                    endDate: planDetails.endDate || null,
                    description: planDetails.description || '',
                    calorieTarget: planDetails.calorieTarget || 0,
                    status: plan.status.toLowerCase(),
                    meals: planDetails.meals || [],
                    updatedAt: plan.updatedAt,
                    createdAt: plan.createdAt
                };
            });

            // Display the plans
            displayDietPlans(processedPlans);
        })
        .catch(error => {
            console.error('Error loading diet plans:', error);

            // Hide loading spinner
            if (loadingPlans) {
                loadingPlans.style.display = 'none';
            }

            // Fallback to default plans for development/testing
            const defaultDietPlans = [
                {
                    id: 1,
                    name: 'Weight Loss Program',
                    patient: { id: 1, fullName: 'John Smith' },
                    startDate: '2025-09-15',
                    endDate: '2025-12-15',
                    description: 'A comprehensive weight loss program with balanced nutrition and controlled calorie intake.',
                    calorieTarget: 1800,
                    status: 'active',
                    meals: [
                        { type: 'BREAKFAST', description: 'Oatmeal with fruits', calories: 350, time: '08:00', instructions: 'Cook 1/2 cup oats with water, add 1 sliced banana and 1 tbsp honey.' },
                        { type: 'LUNCH', description: 'Grilled chicken salad', calories: 450, time: '13:00', instructions: '4oz grilled chicken breast with mixed greens, cherry tomatoes, cucumber, and balsamic vinaigrette.' },
                        { type: 'SNACK', description: 'Greek yogurt with nuts', calories: 200, time: '16:00', instructions: '1 cup non-fat Greek yogurt with 1 tbsp mixed nuts and berries.' },
                        { type: 'DINNER', description: 'Salmon with vegetables', calories: 550, time: '19:00', instructions: '5oz baked salmon with 1 cup steamed broccoli and 1/2 cup quinoa.' }
                    ]
                },
                {
                    id: 2,
                    name: 'Diabetes Management Plan',
                    patient: { id: 3, fullName: 'Michael Chen' },
                    startDate: '2025-08-20',
                    endDate: '2026-02-20',
                    description: 'Specialized diet plan for type 2 diabetes management with focus on low glycemic index foods.',
                    calorieTarget: 2000,
                    status: 'active',
                    meals: [
                        { type: 'BREAKFAST', description: 'Vegetable egg white omelet', calories: 300, time: '07:30', instructions: 'Egg white omelet with spinach, bell peppers, and a slice of whole grain toast.' },
                        { type: 'SNACK', description: 'Apple with peanut butter', calories: 150, time: '10:30', instructions: '1 medium apple with 1 tbsp natural peanut butter.' },
                        { type: 'LUNCH', description: 'Lentil soup with salad', calories: 400, time: '13:00', instructions: '1 cup lentil soup with garden salad and olive oil dressing.' },
                        { type: 'SNACK', description: 'Vegetable sticks with hummus', calories: 150, time: '16:00', instructions: 'Carrot and celery sticks with 2 tbsp hummus.' },
                        { type: 'DINNER', description: 'Grilled fish with quinoa', calories: 500, time: '19:00', instructions: 'Grilled tilapia with 1/2 cup quinoa and roasted vegetables.' }
                    ]
                },
                {
                    id: 3,
                    name: 'Muscle Building Plan',
                    patient: { id: 5, fullName: 'Robert Garcia' },
                    startDate: '2025-09-01',
                    endDate: null,
                    description: 'High protein diet plan designed to support muscle growth and recovery after strength training.',
                    calorieTarget: 3000,
                    status: 'active',
                    meals: [
                        { type: 'BREAKFAST', description: 'Protein pancakes with fruits', calories: 550, time: '07:00', instructions: 'Protein pancakes made with 1 scoop protein powder, 1 banana, and 2 eggs. Top with mixed berries.' },
                        { type: 'SNACK', description: 'Protein shake with banana', calories: 300, time: '10:00', instructions: '1 scoop protein powder blended with 1 banana, 1 cup milk, and 1 tbsp peanut butter.' },
                        { type: 'LUNCH', description: 'Chicken rice bowl', calories: 700, time: '13:00', instructions: '6oz grilled chicken with 1 cup brown rice, 1 cup vegetables, and avocado.' },
                        { type: 'SNACK', description: 'Greek yogurt with granola', calories: 350, time: '16:00', instructions: '1 cup Greek yogurt with 1/2 cup granola and honey.' },
                        { type: 'DINNER', description: 'Steak with sweet potatoes', calories: 800, time: '19:00', instructions: '8oz lean steak with 1 large baked sweet potato and steamed vegetables.' },
                        { type: 'SNACK', description: 'Casein protein shake', calories: 300, time: '22:00', instructions: '1 scoop casein protein with milk before bed.' }
                    ]
                }
            ];

            // Display default diet plans
            displayDietPlans(defaultDietPlans);
        });
}

// Function to display diet plans in the list
function displayDietPlans(plans) {
    const dietPlansList = document.getElementById('dietPlansList');
    if (!dietPlansList) return;

    // Clear existing content
    dietPlansList.innerHTML = '';

    if (plans.length === 0) {
        dietPlansList.innerHTML = `
            <div class="alert alert-info">
                No diet plans found. Create a new diet plan to get started.
            </div>
        `;
        return;
    }

    // Create a row to hold diet plan cards
    let row = document.createElement('div');
    row.className = 'row';
    dietPlansList.appendChild(row);

    // Add diet plan cards
    plans.forEach(plan => {
        const colDiv = document.createElement('div');
        colDiv.className = 'col-md-4 mb-4';

        // Format dates
        const startDate = new Date(plan.startDate).toLocaleDateString('en-US', {
            year: 'numeric', month: 'short', day: 'numeric'
        });
        const endDate = plan.endDate
            ? new Date(plan.endDate).toLocaleDateString('en-US', {
                year: 'numeric', month: 'short', day: 'numeric'
            })
            : 'Ongoing';

        // Calculate total calories
        const totalCalories = plan.meals
            ? plan.meals.reduce((total, meal) => total + (meal.calories || 0), 0)
            : 0;

        colDiv.innerHTML = `
            <div class="card h-100">
                <div class="plan-header">
                    <h5 class="card-title">${plan.name}</h5>
                    <div class="d-flex justify-content-between align-items-center">
                        <span class="badge badge-diet">${plan.status.toUpperCase()}</span>
                        <span>ID: ${plan.id}</span>
                    </div>
                </div>
                <div class="card-body">
                    <p><strong>Patient:</strong> ${plan.patient.fullName}</p>
                    <p><strong>Period:</strong> ${startDate} to ${endDate}</p>
                    <p><strong>Daily Target:</strong> ${plan.calorieTarget || 'Not specified'} calories</p>
                    <p>${plan.description || ''}</p>
                    
                    <div class="meals-summary">
                        <h6>Meals (${plan.meals ? plan.meals.length : 0}):</h6>
                        <p class="small text-muted">Total: ${totalCalories} calories</p>
                        <ul class="list-group list-group-flush">
                            ${plan.meals ? plan.meals.map(meal => `
                                <li class="list-group-item p-2 small">
                                    <strong>${meal.type}:</strong> ${meal.description} (${meal.calories || 0} cal)
                                </li>
                            `).join('') : ''}
                        </ul>
                    </div>
                </div>
                <div class="card-footer bg-transparent">
                    <div class="plan-actions">
                        <button class="btn btn-sm btn-outline-primary view-plan" data-id="${plan.id}">
                            <i class="bi bi-eye"></i> View
                        </button>
                        <button class="btn btn-sm btn-outline-secondary edit-plan" data-id="${plan.id}">
                            <i class="bi bi-pencil"></i> Edit
                        </button>
                        <button class="btn btn-sm btn-outline-danger delete-plan" data-id="${plan.id}">
                            <i class="bi bi-trash"></i> Delete
                        </button>
                    </div>
                </div>
            </div>
        `;

        row.appendChild(colDiv);
    });

    // Add event listeners for action buttons
    addActionButtonEventListeners();
}

// Function to add event listeners to action buttons
function addActionButtonEventListeners() {
    // View plan buttons
    document.querySelectorAll('.view-plan').forEach(button => {
        button.addEventListener('click', function() {
            const planId = this.getAttribute('data-id');
            viewDietPlan(planId);
        });
    });

    // Edit plan buttons
    document.querySelectorAll('.edit-plan').forEach(button => {
        button.addEventListener('click', function() {
            const planId = this.getAttribute('data-id');
            loadDietPlanForEditing(planId);
        });
    });

    // Delete plan buttons
    document.querySelectorAll('.delete-plan').forEach(button => {
        button.addEventListener('click', function() {
            const planId = this.getAttribute('data-id');
            if (confirm('Are you sure you want to delete this diet plan? This cannot be undone.')) {
                deleteDietPlan(planId);
            }
        });
    });
}

// Function to add a new meal item to the form
function addNewMealItem() {
    const mealContainer = document.getElementById('mealContainer');
    if (!mealContainer) return;

    const newMeal = document.createElement('div');
    newMeal.className = 'meal-item mb-3 p-3 border rounded';
    newMeal.innerHTML = `
        <div class="d-flex justify-content-between mb-2">
            <h6 class="mb-0">Additional Meal</h6>
            <button type="button" class="btn-close remove-meal"></button>
        </div>
        <div class="row">
            <div class="col-md-3">
                <label class="form-label">Meal Type</label>
                <select class="form-select meal-type">
                    <option value="BREAKFAST">Breakfast</option>
                    <option value="LUNCH">Lunch</option>
                    <option value="DINNER">Dinner</option>
                    <option value="SNACK">Snack</option>
                </select>
            </div>
            <div class="col-md-4">
                <label class="form-label">Description</label>
                <input type="text" class="form-control meal-description" placeholder="e.g., Oatmeal with fruits">
            </div>
            <div class="col-md-2">
                <label class="form-label">Calories</label>
                <input type="number" class="form-control meal-calories" placeholder="e.g., 350">
            </div>
            <div class="col-md-3">
                <label class="form-label">Recommended Time</label>
                <input type="time" class="form-control meal-time">
            </div>
        </div>
        <div class="row mt-2">
            <div class="col-md-12">
                <label class="form-label">Instructions</label>
                <textarea class="form-control meal-instructions" rows="2" placeholder="Preparation instructions or notes"></textarea>
            </div>
        </div>
    `;

    mealContainer.appendChild(newMeal);

    // Add event listener to remove button
    newMeal.querySelector('.remove-meal').addEventListener('click', function() {
        mealContainer.removeChild(newMeal);
    });
}

// Function to save a new diet plan
function saveDietPlan() {
    const form = document.getElementById('newDietPlanForm');
    const isEdit = form.dataset.mode === 'edit';
    const planId = isEdit ? form.dataset.planId : null;

    // Get form values
    const patientId = document.getElementById('patientSelect').value;
    const planName = document.getElementById('planName').value;
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value || null;
    const description = document.getElementById('planDescription').value;
    const calorieTarget = document.getElementById('calorieTarget').value;

    // Validate required fields
    if (!patientId || !planName || !startDate) {
        alert('Please fill in all required fields.');
        return;
    }

    // Collect meal data
    const meals = [];
    const mealItems = document.querySelectorAll('.meal-item');

    mealItems.forEach(item => {
        const mealType = item.querySelector('.meal-type').value;
        const mealDesc = item.querySelector('.meal-description').value;

        if (mealDesc) { // Only add meals with descriptions
            const meal = {
                type: mealType,
                description: mealDesc,
                calories: parseInt(item.querySelector('.meal-calories').value) || 0,
                time: item.querySelector('.meal-time').value,
                instructions: item.querySelector('.meal-instructions').value
            };
            meals.push(meal);
        }
    });

    // Check if there are meals
    if (meals.length === 0) {
        alert('Please add at least one meal to the diet plan.');
        return;
    }

    // Create diet plan object
    const dietPlan = {
        patientId: patientId,
        dietitianId: getCurrentUserId(), // Get current dietitian ID
        name: planName,
        startDate: startDate,
        endDate: endDate,
        description: description,
        calorieTarget: parseInt(calorieTarget) || 0,
        status: 'ACTIVE',
        meals: meals
    };

    // Show loading state
    const submitButton = form.querySelector('button[type="submit"]');
    const originalButtonText = submitButton.innerHTML;
    submitButton.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Saving...';
    submitButton.disabled = true;

    // Determine API endpoint and method based on whether this is a new plan or an update
    const apiUrl = isEdit ? `/api/dietplans/${planId}` : '/api/dietplans';
    const apiMethod = isEdit ? 'PUT' : 'POST';

    // Send data to the server
    fetch(apiUrl, {
        method: apiMethod,
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(dietPlan)
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Failed to save diet plan');
        }
        return response.json();
    })
    .then(data => {
        console.log('Diet plan saved successfully:', data);

        // Reset the form
        form.reset();
        form.dataset.mode = '';
        form.dataset.planId = '';

        // Clear meals except the first one
        const mealContainer = document.getElementById('mealContainer');
        const firstMeal = mealContainer.querySelector('.meal-item');

        // Keep only the first meal and clear its values
        if (firstMeal) {
            mealContainer.innerHTML = '';
            const newFirstMeal = firstMeal.cloneNode(true);
            const inputs = newFirstMeal.querySelectorAll('input, textarea');
            inputs.forEach(input => input.value = '');
            mealContainer.appendChild(newFirstMeal);
        }

        // Show success message
        alert(`Diet plan ${isEdit ? 'updated' : 'created'} successfully!`);

        // Switch to the All Diet Plans tab and reload the plans
        document.getElementById('plans-tab').click();
        loadDefaultDietPlans();
    })
    .catch(error => {
        console.error('Error saving diet plan:', error);
        alert('Failed to save diet plan: ' + error.message);
    })
    .finally(() => {
        // Restore button state
        submitButton.innerHTML = originalButtonText;
        submitButton.disabled = false;
    });
}

// Function to get the current user ID (logged-in dietitian)
function getCurrentUserId() {
    // In a real application, this would get the user ID from the session
    // For now, we'll use localStorage if available, or a default value
    const userId = localStorage.getItem('userId');
    if (userId) {
        return userId;
    }

    // Default to user ID 1 for demonstration purposes
    return 1;
}

// Function to view a diet plan details
function viewDietPlan(planId) {
    // Fetch the plan details from the server
    fetch(`/api/dietplans/${planId}`)
        .then(response => {
            if (!response.ok) {
                throw new Error('Failed to load diet plan details');
            }
            return response.json();
        })
        .then(plan => {
            // Parse the plan details
            let planDetails;
            try {
                planDetails = JSON.parse(plan.planDetails);
            } catch (e) {
                console.error('Error parsing plan details:', e);
                planDetails = {};
            }

            // Display the plan details in a modal or dedicated section
            const detailsContainer = document.getElementById('planDetails');
            if (detailsContainer) {
                detailsContainer.innerHTML = `
                    <h5>${planDetails.name || 'Unnamed Plan'}</h5>
                    <p><strong>Patient:</strong> ${plan.patient.fullName || 'Unknown Patient'}</p>
                    <p><strong>Period:</strong> ${new Date(planDetails.startDate).toLocaleDateString()} to ${planDetails.endDate ? new Date(planDetails.endDate).toLocaleDateString() : 'Ongoing'}</p>
                    <p><strong>Daily Target:</strong> ${planDetails.calorieTarget || 'Not specified'} calories</p>
                    <p><strong>Status:</strong> ${plan.status}</p>
                    <p><strong>Description:</strong> ${planDetails.description || ''}</p>
                    
                    <h6>Meals:</h6>
                    <ul class="list-group">
                        ${planDetails.meals ? planDetails.meals.map(meal => `
                            <li class="list-group-item">
                                <strong>${meal.type}:</strong> ${meal.description} (${meal.calories || 0} cal)
                                <br>
                                <small class="text-muted">Recommended time: ${meal.time || 'Not specified'}</small>
                                <br>
                                <small class="text-muted">Instructions: ${meal.instructions || 'No instructions'}</small>
                            </li>
                        `).join('') : '<li class="list-group-item">No meals found for this plan.</li>'}
                    </ul>
                `;

                // Show the details container
                detailsContainer.style.display = 'block';
            }
        })
        .catch(error => {
            console.error('Error loading diet plan details:', error);
            alert('Failed to load diet plan details: ' + error.message);
        });
}

// Function to load a diet plan for editing
function loadDietPlanForEditing(planId) {
    // Get form element first
    const form = document.getElementById('newDietPlanForm');
    if (!form) {
        console.error('Diet plan form not found');
        alert('Diet plan form not found');
        return;
    }

    // Switch to the Create tab to show the form
    document.getElementById('create-tab').click();

    // Fetch the plan details from the server
    fetch(`/api/dietplans/${planId}`)
        .then(response => {
            if (!response.ok) {
                throw new Error('Failed to load diet plan for editing');
            }
            return response.json();
        })
        .then(plan => {
            // Parse the plan details
            let planDetails;
            try {
                planDetails = JSON.parse(plan.planDetails);
            } catch (e) {
                console.error('Error parsing plan details:', e);
                planDetails = {};
            }

            // Populate the form fields with the plan data
            document.getElementById('patientSelect').value = plan.patient.id;
            document.getElementById('planName').value = planDetails.name || '';
            document.getElementById('startDate').value = planDetails.startDate || '';
            document.getElementById('endDate').value = planDetails.endDate || '';
            document.getElementById('planDescription').value = planDetails.description || '';
            document.getElementById('calorieTarget').value = planDetails.calorieTarget || '';

            // Clear existing meal items
            const mealContainer = document.getElementById('mealContainer');
            if (mealContainer) {
                mealContainer.innerHTML = '';
            }

            // Add meal items to the form
            if (planDetails.meals && planDetails.meals.length > 0) {
                planDetails.meals.forEach(meal => {
                    // Create a new meal item element
                    const mealItem = document.createElement('div');
                    mealItem.className = 'meal-item mb-3 p-3 border rounded';
                    mealItem.innerHTML = `
                        <div class="d-flex justify-content-between mb-2">
                            <h6 class="mb-0">${meal.type}</h6>
                            <button type="button" class="btn-close remove-meal"></button>
                        </div>
                        <div class="row">
                            <div class="col-md-3">
                                <label class="form-label">Meal Type</label>
                                <select class="form-select meal-type">
                                    <option value="BREAKFAST" ${meal.type === 'BREAKFAST' ? 'selected' : ''}>Breakfast</option>
                                    <option value="LUNCH" ${meal.type === 'LUNCH' ? 'selected' : ''}>Lunch</option>
                                    <option value="DINNER" ${meal.type === 'DINNER' ? 'selected' : ''}>Dinner</option>
                                    <option value="SNACK" ${meal.type === 'SNACK' ? 'selected' : ''}>Snack</option>
                                </select>
                            </div>
                            <div class="col-md-4">
                                <label class="form-label">Description</label>
                                <input type="text" class="form-control meal-description" placeholder="e.g., Oatmeal with fruits" value="${meal.description}">
                            </div>
                            <div class="col-md-2">
                                <label class="form-label">Calories</label>
                                <input type="number" class="form-control meal-calories" placeholder="e.g., 350" value="${meal.calories || ''}">
                            </div>
                            <div class="col-md-3">
                                <label class="form-label">Recommended Time</label>
                                <input type="time" class="form-control meal-time" value="${meal.time || ''}">
                            </div>
                        </div>
                        <div class="row mt-2">
                            <div class="col-md-12">
                                <label class="form-label">Instructions</label>
                                <textarea class="form-control meal-instructions" rows="2" placeholder="Preparation instructions or notes">${meal.instructions || ''}</textarea>
                            </div>
                        </div>
                    `;

                    // Add the meal item to the container
                    mealContainer.appendChild(mealItem);

                    // Add event listener to remove button
                    mealItem.querySelector('.remove-meal').addEventListener('click', function() {
                        mealContainer.removeChild(mealItem);
                    });
                });
            } else {
                // If no meals found, add a placeholder meal item
                addNewMealItem();
            }

            // Set form mode to edit and store the plan ID
            form.dataset.mode = 'edit';
            form.dataset.planId = planId;

            // Update the submit button text to indicate editing
            const submitButton = form.querySelector('button[type="submit"]');
            if (submitButton) {
                submitButton.textContent = 'Update Diet Plan';
            }
        })
        .catch(error => {
            console.error('Error loading diet plan for editing:', error);
            alert('Failed to load diet plan for editing: ' + error.message);
        });
}

// Function to delete a diet plan
function deleteDietPlan(planId) {
    // Show loading spinner on the delete button
    const deleteButton = document.querySelector(`.delete-plan[data-id="${planId}"]`);
    if (deleteButton) {
        const originalButtonHtml = deleteButton.innerHTML;
        deleteButton.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>';
        deleteButton.disabled = true;

        // Send a DELETE request directly to the API
        fetch(`/api/dietplans/${planId}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            }
        })
        .then(response => {
            if (!response.ok) {
                throw new Error('Failed to delete diet plan');
            }

            // Remove the plan from the UI immediately
            const planCard = deleteButton.closest('.col-md-4');
            if (planCard) {
                planCard.remove();
            }

            // Show success message
            alert('Diet plan deleted successfully.');

            // Check if there are no more plans and show appropriate message
            const plansContainer = document.getElementById('dietPlansList');
            if (plansContainer && plansContainer.querySelectorAll('.col-md-4').length === 0) {
                plansContainer.innerHTML = `
                    <div class="alert alert-info">
                        No diet plans found. Create a new diet plan to get started.
                    </div>
                `;
            }
        })
        .catch(error => {
            console.error('Error deleting diet plan:', error);
            alert('Failed to delete diet plan: ' + error.message);

            // Restore button state
            deleteButton.innerHTML = originalButtonHtml;
            deleteButton.disabled = false;
        });
    }
}

// Function to set up event listeners for template buttons
function setupTemplateButtonListeners() {
    // Use Template buttons
    document.querySelectorAll('.card-footer .btn-primary').forEach(button => {
        button.addEventListener('click', function() {
            const templateCard = this.closest('.card');
            const templateName = templateCard.querySelector('.card-header h5').textContent;
            useTemplate(templateCard);
        });
    });

    // Edit Template buttons
    document.querySelectorAll('.card-footer .btn-outline-primary').forEach(button => {
        button.addEventListener('click', function() {
            const templateCard = this.closest('.card');
            const templateName = templateCard.querySelector('.card-header h5').textContent;
            editTemplate(templateCard);
        });
    });
}

// Function to use a template to create a new diet plan
function useTemplate(templateCard) {
    // Extract template data
    const templateName = templateCard.querySelector('.card-header h5').textContent;
    const description = templateCard.querySelector('.card-body p:nth-child(2)').textContent.replace('Description: ', '');

    // Get calorie range
    const calorieText = templateCard.querySelector('.card-body p:nth-child(1)').textContent;
    const calorieMatch = calorieText.match(/(\d+)-(\d+)/);
    let calorieTarget = 2000; // Default
    if (calorieMatch && calorieMatch.length >= 3) {
        // Use average of min and max as target
        calorieTarget = Math.floor((parseInt(calorieMatch[1]) + parseInt(calorieMatch[2])) / 2);
    }

    // Get features
    const features = [];
    const featuresList = templateCard.querySelectorAll('.card-body ul li');
    featuresList.forEach(item => {
        features.push(item.textContent);
    });

    // Switch to Create New Plan tab
    document.getElementById('create-tab').click();

    // Fill in the form with template data
    document.getElementById('planName').value = templateName;
    document.getElementById('planDescription').value = description;
    document.getElementById('calorieTarget').value = calorieTarget;

    // Set today's date as start date
    const today = new Date();
    const formattedDate = today.toISOString().split('T')[0]; // Format as YYYY-MM-DD
    document.getElementById('startDate').value = formattedDate;

    // Add standard meals based on template
    const mealContainer = document.getElementById('mealContainer');
    if (mealContainer) {
        // Clear existing meals
        mealContainer.innerHTML = '';

        // Add default meals based on template type
        if (templateName.includes('Weight Loss')) {
            addTemplateMeals([
                { type: 'BREAKFAST', desc: 'Oatmeal with fruits', calories: 350, time: '08:00', instructions: 'Cook 1/2 cup oats with water, add 1 sliced banana and 1 tbsp honey.' },
                { type: 'LUNCH', desc: 'Grilled chicken salad', calories: 450, time: '13:00', instructions: '4oz grilled chicken breast with mixed greens, cherry tomatoes, cucumber, and balsamic vinaigrette.' },
                { type: 'SNACK', desc: 'Greek yogurt with nuts', calories: 200, time: '16:00', instructions: '1 cup non-fat Greek yogurt with 1 tbsp mixed nuts and berries.' },
                { type: 'DINNER', desc: 'Salmon with vegetables', calories: 550, time: '19:00', instructions: '5oz baked salmon with 1 cup steamed broccoli and 1/2 cup quinoa.' }
            ]);
        } else if (templateName.includes('Diabetes')) {
            addTemplateMeals([
                { type: 'BREAKFAST', desc: 'Vegetable egg white omelet', calories: 300, time: '07:30', instructions: 'Egg white omelet with spinach, bell peppers, and a slice of whole grain toast.' },
                { type: 'SNACK', desc: 'Apple with peanut butter', calories: 150, time: '10:30', instructions: '1 medium apple with 1 tbsp natural peanut butter.' },
                { type: 'LUNCH', desc: 'Lentil soup with salad', calories: 400, time: '13:00', instructions: '1 cup lentil soup with garden salad and olive oil dressing.' },
                { type: 'SNACK', desc: 'Vegetable sticks with hummus', calories: 150, time: '16:00', instructions: 'Carrot and celery sticks with 2 tbsp hummus.' },
                { type: 'DINNER', desc: 'Grilled fish with quinoa', calories: 500, time: '19:00', instructions: 'Grilled tilapia with 1/2 cup quinoa and roasted vegetables.' }
            ]);
        } else if (templateName.includes('High Protein')) {
            addTemplateMeals([
                { type: 'BREAKFAST', desc: 'Protein pancakes with fruits', calories: 550, time: '07:00', instructions: 'Protein pancakes made with 1 scoop protein powder, 1 banana, and 2 eggs. Top with mixed berries.' },
                { type: 'SNACK', desc: 'Protein shake with banana', calories: 300, time: '10:00', instructions: '1 scoop protein powder blended with 1 banana, 1 cup milk, and 1 tbsp peanut butter.' },
                { type: 'LUNCH', desc: 'Chicken rice bowl', calories: 700, time: '13:00', instructions: '6oz grilled chicken with 1 cup brown rice, 1 cup vegetables, and avocado.' },
                { type: 'SNACK', desc: 'Greek yogurt with granola', calories: 350, time: '16:00', instructions: '1 cup Greek yogurt with 1/2 cup granola and honey.' },
                { type: 'DINNER', desc: 'Steak with sweet potatoes', calories: 800, time: '19:00', instructions: '8oz lean steak with 1 large baked sweet potato and steamed vegetables.' }
            ]);
        } else {
            // Generic template
            addTemplateMeals([
                { type: 'BREAKFAST', desc: 'Healthy breakfast option', calories: 400, time: '08:00', instructions: 'Prepare a balanced breakfast with protein, complex carbs, and healthy fats.' },
                { type: 'LUNCH', desc: 'Balanced lunch meal', calories: 500, time: '13:00', instructions: 'Include lean protein, vegetables, and whole grains.' },
                { type: 'DINNER', desc: 'Nutritious dinner', calories: 600, time: '19:00', instructions: 'Focus on lean protein, vegetables, and moderate portions.' }
            ]);
        }
    }

    alert(`Template "${templateName}" has been applied to the new diet plan. Please select a patient and adjust details as needed before saving.`);
}

// Helper function to add template meals to the form
function addTemplateMeals(meals) {
    const mealContainer = document.getElementById('mealContainer');
    if (!mealContainer) return;

    meals.forEach(meal => {
        const newMeal = document.createElement('div');
        newMeal.className = 'meal-item mb-3 p-3 border rounded';
        newMeal.innerHTML = `
            <div class="d-flex justify-content-between mb-2">
                <h6 class="mb-0">${meal.type}</h6>
                <button type="button" class="btn-close remove-meal"></button>
            </div>
            <div class="row">
                <div class="col-md-3">
                    <label class="form-label">Meal Type</label>
                    <select class="form-select meal-type">
                        <option value="BREAKFAST" ${meal.type === 'BREAKFAST' ? 'selected' : ''}>Breakfast</option>
                        <option value="LUNCH" ${meal.type === 'LUNCH' ? 'selected' : ''}>Lunch</option>
                        <option value="DINNER" ${meal.type === 'DINNER' ? 'selected' : ''}>Dinner</option>
                        <option value="SNACK" ${meal.type === 'SNACK' ? 'selected' : ''}>Snack</option>
                    </select>
                </div>
                <div class="col-md-4">
                    <label class="form-label">Description</label>
                    <input type="text" class="form-control meal-description" placeholder="e.g., Oatmeal with fruits" value="${meal.desc}">
                </div>
                <div class="col-md-2">
                    <label class="form-label">Calories</label>
                    <input type="number" class="form-control meal-calories" placeholder="e.g., 350" value="${meal.calories}">
                </div>
                <div class="col-md-3">
                    <label class="form-label">Recommended Time</label>
                    <input type="time" class="form-control meal-time" value="${meal.time}">
                </div>
            </div>
            <div class="row mt-2">
                <div class="col-md-12">
                    <label class="form-label">Instructions</label>
                    <textarea class="form-control meal-instructions" rows="2" placeholder="Preparation instructions or notes">${meal.instructions}</textarea>
                </div>
            </div>
        `;

        mealContainer.appendChild(newMeal);

        // Add event listener to remove button
        newMeal.querySelector('.remove-meal').addEventListener('click', function() {
            mealContainer.removeChild(newMeal);
        });
    });
}

// Function to edit a template
function editTemplate(templateCard) {
    // Get template data
    const templateName = templateCard.querySelector('.card-header h5').textContent;
    const calorieText = templateCard.querySelector('.card-body p:nth-child(1)').textContent;
    const description = templateCard.querySelector('.card-body p:nth-child(2)').textContent.replace('Description: ', '');

    // Parse calorie range
    const calorieMatch = calorieText.match(/(\d+)-(\d+)/);
    let calorieMin = 1500;
    let calorieMax = 2000;
    if (calorieMatch && calorieMatch.length >= 3) {
        calorieMin = parseInt(calorieMatch[1]);
        calorieMax = parseInt(calorieMatch[2]);
    }

    // Get features
    const features = [];
    const featuresList = templateCard.querySelectorAll('.card-body ul li');
    featuresList.forEach(item => {
        features.push(item.textContent.trim());
    });

    // Open the template modal
    const templateModal = new bootstrap.Modal(document.getElementById('newTemplateModal'));
    templateModal.show();

    // Fill in the form with template data
    document.getElementById('templateName').value = templateName;
    document.getElementById('templateDescription').value = description;
    document.getElementById('calorieMin').value = calorieMin;
    document.getElementById('calorieMax').value = calorieMax;

    // Add features
    const featuresList_elem = document.getElementById('featuresList');
    featuresList_elem.innerHTML = '';
    features.forEach(feature => {
        addFeatureToList(feature);
    });
}

// Function to add a template meal
function addTemplateMeal() {
    const container = document.getElementById('templateMealsContainer');
    if (!container) return;

    const newMeal = document.createElement('div');
    newMeal.className = 'meal-template p-2 border rounded mb-2';
    newMeal.innerHTML = `
        <div class="row">
            <div class="col-md-3">
                <select class="form-select">
                    <option value="BREAKFAST">Breakfast</option>
                    <option value="LUNCH">Lunch</option>
                    <option value="DINNER">Dinner</option>
                    <option value="SNACK">Snack</option>
                </select>
            </div>
            <div class="col-md-7">
                <input type="text" class="form-control" placeholder="Description">
            </div>
            <div class="col-md-2">
                <button type="button" class="btn btn-sm btn-outline-danger w-100 remove-template-meal">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `;

    container.appendChild(newMeal);

    // Add event listener to remove button
    newMeal.querySelector('.remove-template-meal').addEventListener('click', function() {
        container.removeChild(newMeal);
    });
}

// Function to add a feature to the feature list
function addFeature() {
    const featureInput = document.getElementById('featureInput');
    const feature = featureInput.value.trim();

    if (feature) {
        addFeatureToList(feature);
        featureInput.value = ''; // Clear input
    }
}

// Helper function to add a feature to the features list
function addFeatureToList(feature) {
    const featuresList = document.getElementById('featuresList');

    const featureItem = document.createElement('div');
    featureItem.className = 'd-flex justify-content-between align-items-center p-2 mb-1 bg-light rounded';
    featureItem.innerHTML = `
        <span>${feature}</span>
        <button type="button" class="btn-close btn-sm remove-feature"></button>
    `;

    featuresList.appendChild(featureItem);

    // Add event listener to remove button
    featureItem.querySelector('.remove-feature').addEventListener('click', function() {
        featuresList.removeChild(featureItem);
    });
}

// Function to save a template
function saveTemplate() {
    // Get template data
    const templateName = document.getElementById('templateName').value;
    const description = document.getElementById('templateDescription').value;
    const calorieMin = document.getElementById('calorieMin').value;
    const calorieMax = document.getElementById('calorieMax').value;

    // Validate required fields
    if (!templateName) {
        alert('Please enter a template name.');
        return;
    }

    // Get features
    const features = [];
    document.querySelectorAll('#featuresList > div > span').forEach(span => {
        features.push(span.textContent);
    });

    // Get meals
    const meals = [];
    document.querySelectorAll('.meal-template').forEach(mealElem => {
        const mealType = mealElem.querySelector('select').value;
        const description = mealElem.querySelector('input').value;

        if (description) {
            meals.push({
                type: mealType,
                description: description
            });
        }
    });

    // Create template object
    const template = {
        name: templateName,
        description: description,
        calorieMin: calorieMin,
        calorieMax: calorieMax,
        features: features,
        meals: meals
    };

    // In a real app, you would send this to the server
    console.log('Saving template:', template);

    // For demo purposes, just close the modal and show a success message
    const modal = bootstrap.Modal.getInstance(document.getElementById('newTemplateModal'));
    modal.hide();

    alert(`Template "${templateName}" has been saved successfully.`);

    // Refresh templates list or add the new template to the UI
    // This would typically be done via an API call in a real application
    addOrUpdateTemplateInUI(template);
}

// Function to add or update a template in the UI
function addOrUpdateTemplateInUI(template) {
    const templatesContainer = document.getElementById('templatesContainer');
    if (!templatesContainer) return;

    // Check if template already exists
    let templateCard = null;
    document.querySelectorAll('#templatesContainer .card-header h5').forEach(heading => {
        if (heading.textContent === template.name) {
            templateCard = heading.closest('.col-md-4');
        }
    });

    // Generate HTML for features
    const featuresHtml = template.features.map(feature => `<li>${feature}</li>`).join('');

    // If template exists, update it
    if (templateCard) {
        templateCard.querySelector('.card-body').innerHTML = `
            <p><strong>Calorie Range:</strong> ${template.calorieMin}-${template.calorieMax} kcal</p>
            <p><strong>Description:</strong> ${template.description}</p>
            <p class="mb-0"><strong>Features:</strong></p>
            <ul>
                ${featuresHtml}
            </ul>
        `;
    } else {
        // Otherwise, create a new template card
        const colDiv = document.createElement('div');
        colDiv.className = 'col-md-4';

        // Generate random header color
        const colors = ['#2196F3', '#4CAF50', '#17a2b8', '#6f42c1', '#fd7e14'];
        const randomColor = colors[Math.floor(Math.random() * colors.length)];

        colDiv.innerHTML = `
            <div class="card h-100">
                <div class="card-header" style="background-color: ${randomColor}; color: white;">
                    <h5 class="mb-0">${template.name}</h5>
                </div>
                <div class="card-body">
                    <p><strong>Calorie Range:</strong> ${template.calorieMin}-${template.calorieMax} kcal</p>
                    <p><strong>Description:</strong> ${template.description}</p>
                    <p class="mb-0"><strong>Features:</strong></p>
                    <ul>
                        ${featuresHtml}
                    </ul>
                </div>
                <div class="card-footer d-flex justify-content-between">
                    <button class="btn btn-sm btn-outline-primary">
                        <i class="fas fa-edit me-1"></i> Edit
                    </button>
                    <button class="btn btn-sm btn-primary">
                        <i class="fas fa-check-circle me-1"></i> Use Template
                    </button>
                </div>
            </div>
        `;

        templatesContainer.appendChild(colDiv);

        // Re-add event listeners
        setupTemplateButtonListeners();
    }
}
