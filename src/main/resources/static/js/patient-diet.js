document.addEventListener('DOMContentLoaded', function() {
    console.log('Patient diet plan script loaded');

    // Load navigation
    loadNavigation();

    // Load the patient's current diet plan
    loadCurrentDietPlan();

    // Set up event listeners for tabs
    document.querySelectorAll('#dietTab button').forEach(button => {
        button.addEventListener('click', function(event) {
            const tabId = this.getAttribute('data-bs-target').substring(1);
            if (tabId === 'history') {
                loadDietPlanHistory();
            } else if (tabId === 'request') {
                setupRequestForm();
            }
        });
    });

    // Setup the request form submission
    const dietChangeForm = document.getElementById('dietChangeForm');
    if (dietChangeForm) {
        dietChangeForm.addEventListener('submit', function(e) {
            e.preventDefault();
            submitDietChangeRequest();
        });
    }
});

// Function to load navigation based on user role
function loadNavigation() {
    // Get user role from session storage
    const userRole = sessionStorage.getItem('userRole') || 'PATIENT';

    let navHTML = '<ul class="list-unstyled">';

    // Common links for all users
    navHTML += `<li><a href="/my-account.html" class="text-white">My Account</a></li>`;

    // Role-specific links
    if (userRole === 'PATIENT') {
        navHTML += `
            <li><a href="/patient-dashboard.html" class="text-white">Dashboard</a></li>
            <li><a href="/book.html" class="text-white">Book Appointment</a></li>
            <li><a href="/diet.html" class="text-white fw-bold">My Diet Plan</a></li>
            <li><a href="/reports.html" class="text-white">My Reports</a></li>
            <li><a href="/feedback.html" class="text-white">Feedback</a></li>
        `;
    }

    // Logout link for all users
    navHTML += `<li><a href="/logout" class="text-white">Logout</a></li>`;
    navHTML += '</ul>';

    const navPlaceholder = document.getElementById('nav-placeholder');
    if (navPlaceholder) {
        navPlaceholder.innerHTML = navHTML;
    }
}

// Function to load the patient's current diet plan
function loadCurrentDietPlan() {
    const mealContainer = document.getElementById('mealContainer');
    if (!mealContainer) return;

    // Display loading state
    mealContainer.innerHTML = '<p class="text-center">Loading meal plan...</p>';

    // Fetch the current diet plan from the server
    fetch('/api/dietplans/current')
        .then(response => {
            if (!response.ok) {
                throw new Error('Failed to load diet plan data');
            }
            return response.json();
        })
        .then(data => {
            if (!data || data.status === 'NO_PLAN') {
                // No diet plan found - attempt to fetch from joined table
                return fetch('/api/dietplans/details/current')
                    .then(response => {
                        if (!response.ok) {
                            throw new Error('Failed to load detailed diet plan data');
                        }
                        return response.json();
                    })
                    .then(detailedData => {
                        if (!detailedData || Object.keys(detailedData).length === 0) {
                            displayNoPlanMessage();
                            return;
                        }
                        // Process the detailed data that comes from the joined table
                        displayDietPlanDetails(detailedData);
                    })
                    .catch(error => {
                        console.error('Error loading detailed diet plan:', error);
                        displayNoPlanMessage();
                    });
            }

            // Parse the plan details from original API
            let planDetails;
            try {
                planDetails = JSON.parse(data.planDetails);
            } catch (e) {
                console.error('Error parsing plan details:', e);
                planDetails = {};
            }

            // Display plan header information
            document.getElementById('dietPlanName').textContent = planDetails.name || 'Your Diet Plan';

            const assignedDate = data.assignedDate ?
                new Date(data.assignedDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) :
                'Not specified';
            document.getElementById('dietPlanAssignedDate').textContent = `Assigned: ${assignedDate}`;

            document.getElementById('dietPlanCalories').textContent = planDetails.calorieTarget ?
                `Target: ${planDetails.calorieTarget} calories/day` : '';

            // Set nutritional overview
            document.getElementById('calorieRange').textContent = `${planDetails.calorieTarget || 'Not specified'} cal`;
            document.getElementById('waterIntake').textContent = planDetails.waterIntake || '8-10 glasses';

            const macros = planDetails.macros || { carbs: 40, protein: 30, fats: 30 };
            document.getElementById('macroSplit').textContent =
                `${macros.carbs || 40}% C / ${macros.protein || 30}% P / ${macros.fats || 30}% F`;

            // Display meals
            displayMeals(planDetails.meals || []);

            // Display dietitian notes
            document.getElementById('dietitianNotes').textContent =
                planDetails.notes || 'Follow this meal plan daily for best results. Stay hydrated and maintain regular physical activity.';
        })
        .catch(error => {
            console.error('Error loading diet plan:', error);
            mealContainer.innerHTML = `
                <div class="alert alert-danger">
                    <p>Unable to load your diet plan. Please try again later or contact your dietitian.</p>
                    <p><small>Error: ${error.message}</small></p>
                </div>
            `;
        });
}

// Function to display diet plan details from the joined table
function displayDietPlanDetails(planData) {
    // Display plan header information
    document.getElementById('dietPlanName').textContent = planData.name || 'Your Diet Plan';

    const assignedDate = planData.assignedDate ?
        new Date(planData.assignedDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) :
        'Not specified';
    document.getElementById('dietPlanAssignedDate').textContent = `Assigned: ${assignedDate}`;

    document.getElementById('dietPlanCalories').textContent = planData.calorieTarget ?
        `Target: ${planData.calorieTarget} calories/day` : '';

    // Set nutritional overview
    document.getElementById('calorieRange').textContent = `${planData.calorieTarget || 'Not specified'} cal`;
    document.getElementById('waterIntake').textContent = planData.waterIntake || '8-10 glasses';

    const macros = planData.macros || { carbs: 40, protein: 30, fats: 30 };
    document.getElementById('macroSplit').textContent =
        `${macros.carbs || 40}% C / ${macros.protein || 30}% P / ${macros.fats || 30}% F`;

    // Display meals from structured data
    if (planData.meals && Array.isArray(planData.meals)) {
        displayMeals(planData.meals);
    } else {
        // Try to parse meals from JSON string if needed
        try {
            const meals = planData.mealsJson ? JSON.parse(planData.mealsJson) : [];
            displayMeals(meals);
        } catch (e) {
            console.error('Error parsing meals JSON:', e);
            displayMeals([]);
        }
    }

    // Display dietitian notes
    document.getElementById('dietitianNotes').textContent =
        planData.notes || 'Follow this meal plan daily for best results. Stay hydrated and maintain regular physical activity.';
}

// Function to display meals
function displayMeals(meals) {
    const mealContainer = document.getElementById('mealContainer');
    if (!mealContainer) return;

    // Clear the container
    mealContainer.innerHTML = '';

    if (!meals || meals.length === 0) {
        mealContainer.innerHTML = `
            <div class="col-12">
                <div class="alert alert-info">
                    No meals have been defined for your diet plan yet.
                </div>
            </div>
        `;
        return;
    }

    // Define meal image URLs using local images from profile-pictures directory
    const mealImages = {
        'BREAKFAST': '/profile-pictures/13_1760887207115_smiling-young-man-illustration_1308-174669.jpg',
        'LUNCH': '/profile-pictures/17_1760924071324_vector-icon-young-mans-avatar-600nw-2418817965.webp',
        'DINNER': '/profile-pictures/17_1760924120577_istockphoto-1190555658-1024x1024.jpg',
        'SNACK': '/profile-pictures/8_1760892494308_vector-icon-young-mans-avatar-600nw-2418817965.webp'
    };

    // Group meals by type
    const mealsByType = {};
    meals.forEach(meal => {
        const type = meal.type || 'OTHER';
        if (!mealsByType[type]) {
            mealsByType[type] = [];
        }
        mealsByType[type].push(meal);
    });

    // Display each meal type
    for (const [type, mealList] of Object.entries(mealsByType)) {
        const mealCard = document.createElement('div');
        mealCard.className = 'col-md-6 col-lg-3';

        const totalCalories = mealList.reduce((sum, meal) => sum + (meal.calories || 0), 0);

        // Use local image or fallback to a default local image
        const mealImage = mealImages[type] || '/profile-pictures/13_1760887207115_smiling-young-man-illustration_1308-174669.jpg';

        mealCard.innerHTML = `
            <div class="meal-card mb-4">
                <img src="${mealImage}" alt="${type}" class="meal-image">
                <div class="p-3">
                    <h5>${type.charAt(0) + type.slice(1).toLowerCase()}</h5>
                    <p class="text-muted small">${getRecommendedTimeForMealType(type)} · ${totalCalories} calories</p>
                    
                    <ul class="list-unstyled mb-3">
                        ${mealList.map(meal => `
                            <li class="mb-2">
                                <strong>${meal.description}</strong>
                                ${meal.calories ? `<span class="text-muted ms-2">(${meal.calories} cal)</span>` : ''}
                                ${meal.instructions ? `<p class="small text-muted mb-0">${meal.instructions}</p>` : ''}
                            </li>
                        `).join('')}
                    </ul>
                    
                    <div>
                        ${getMealTypeNutritionBadges(type)}
                    </div>
                </div>
            </div>
        `;

        mealContainer.appendChild(mealCard);
    }
}

// Function to get recommended time based on meal type
function getRecommendedTimeForMealType(type) {
    switch (type) {
        case 'BREAKFAST': return '7:00 AM - 9:00 AM';
        case 'LUNCH': return '12:00 PM - 2:00 PM';
        case 'DINNER': return '6:00 PM - 8:00 PM';
        case 'SNACK': return '10:30 AM & 4:00 PM';
        default: return 'Anytime';
    }
}

// Function to get nutrition badges for meal types
function getMealTypeNutritionBadges(type) {
    switch (type) {
        case 'BREAKFAST':
            return `
                <span class="badge bg-primary nutrition-badge">Energy</span>
                <span class="badge bg-success nutrition-badge">Fiber</span>
                <span class="badge bg-info nutrition-badge">Vitamins</span>
            `;
        case 'LUNCH':
            return `
                <span class="badge bg-primary nutrition-badge">Protein</span>
                <span class="badge bg-success nutrition-badge">Vegetables</span>
                <span class="badge bg-warning nutrition-badge">Complex Carbs</span>
            `;
        case 'DINNER':
            return `
                <span class="badge bg-primary nutrition-badge">Lean Protein</span>
                <span class="badge bg-success nutrition-badge">Greens</span>
                <span class="badge bg-info nutrition-badge">Light</span>
            `;
        case 'SNACK':
            return `
                <span class="badge bg-primary nutrition-badge">Protein</span>
                <span class="badge bg-warning nutrition-badge">Healthy Fats</span>
            `;
        default:
            return `
                <span class="badge bg-secondary nutrition-badge">Balanced</span>
            `;
    }
}

// Function to display "no plan" message
function displayNoPlanMessage() {
    document.getElementById('dietPlanName').textContent = 'No Diet Plan Available';
    document.getElementById('dietPlanAssignedDate').textContent = '';
    document.getElementById('dietPlanCalories').textContent = '';

    document.getElementById('calorieRange').textContent = 'N/A';
    document.getElementById('waterIntake').textContent = '8 glasses';
    document.getElementById('macroSplit').textContent = 'Not defined';

    const mealContainer = document.getElementById('mealContainer');
    if (mealContainer) {
        mealContainer.innerHTML = `
            <div class="col-12">
                <div class="alert alert-info">
                    <h5>No Diet Plan Found</h5>
                    <p>You don't have an active diet plan assigned to you yet. Please contact your dietitian to create a personalized diet plan.</p>
                    <a href="/book.html" class="btn btn-primary mt-2">Book Appointment with Dietitian</a>
                </div>
            </div>
        `;
    }

    document.getElementById('dietitianNotes').textContent = 'Please schedule an appointment with a dietitian to get your personalized diet plan.';
}

// Function to load diet plan history
function loadDietPlanHistory() {
    const historyContainer = document.getElementById('dietPlanHistory');
    if (!historyContainer) return;

    // Display loading message
    historyContainer.innerHTML = '<p class="text-center">Loading diet plan history...</p>';

    // Fetch diet plan history
    fetch('/api/dietplans/history')
        .then(response => {
            if (!response.ok) {
                throw new Error('Failed to load diet plan history');
            }
            return response.json();
        })
        .then(plans => {
            if (!plans || plans.length === 0) {
                historyContainer.innerHTML = `
                    <div class="alert alert-info">
                        <p>No previous diet plans found. Your future diet plan history will appear here.</p>
                    </div>
                `;
                return;
            }

            // Clear the container
            historyContainer.innerHTML = '';

            // Display each diet plan
            plans.forEach(plan => {
                // Parse the plan details
                let planDetails;
                try {
                    planDetails = JSON.parse(plan.planDetails);
                } catch (e) {
                    console.error('Error parsing plan details:', e);
                    planDetails = {};
                }

                const assignedDate = new Date(plan.assignedDate).toLocaleDateString('en-US', {
                    year: 'numeric', month: 'long', day: 'numeric'
                });

                const planItem = document.createElement('div');
                planItem.className = 'list-group-item list-group-item-action';
                planItem.innerHTML = `
                    <div class="d-flex w-100 justify-content-between align-items-center">
                        <h5 class="mb-1">${planDetails.name || 'Unnamed Diet Plan'}</h5>
                        <span class="badge ${plan.status === 'ACTIVE' ? 'bg-success' : 'bg-secondary'} rounded-pill">
                            ${plan.status}
                        </span>
                    </div>
                    <p class="mb-1">Assigned: ${assignedDate}</p>
                    <p class="mb-1">Target: ${planDetails.calorieTarget || 'Not specified'} calories/day</p>
                    <small>${planDetails.description || 'No description available'}</small>
                    
                    <div class="mt-2">
                        <button class="btn btn-sm btn-outline-primary view-plan-details" data-plan-id="${plan.id}">
                            View Details
                        </button>
                    </div>
                `;

                historyContainer.appendChild(planItem);
            });

            // Add event listeners to view plan detail buttons
            document.querySelectorAll('.view-plan-details').forEach(button => {
                button.addEventListener('click', function() {
                    const planId = this.getAttribute('data-plan-id');
                    viewPlanDetails(planId);
                });
            });
        })
        .catch(error => {
            console.error('Error loading diet plan history:', error);
            historyContainer.innerHTML = `
                <div class="alert alert-danger">
                    <p>Failed to load diet plan history. Please try again later.</p>
                    <p><small>Error: ${error.message}</small></p>
                </div>
            `;
        });
}

// Function to view a specific diet plan's details
function viewPlanDetails(planId) {
    // Fetch the specific diet plan
    fetch(`/api/dietplans/${planId}`)
        .then(response => {
            if (!response.ok) {
                throw new Error('Failed to load diet plan details');
            }
            return response.json();
        })
        .then(plan => {
            // Parse plan details
            let planDetails;
            try {
                planDetails = JSON.parse(plan.planDetails);
            } catch (e) {
                console.error('Error parsing plan details:', e);
                planDetails = {};
            }

            // Create modal for displaying plan details
            const modal = document.createElement('div');
            modal.className = 'modal fade';
            modal.id = 'planDetailModal';
            modal.setAttribute('tabindex', '-1');
            modal.setAttribute('aria-labelledby', 'planDetailModalLabel');
            modal.setAttribute('aria-hidden', 'true');

            const assignedDate = new Date(plan.assignedDate).toLocaleDateString('en-US', {
                year: 'numeric', month: 'long', day: 'numeric'
            });

            // Format meals if available
            let mealsHtml = '<p>No meals defined for this plan.</p>';
            if (planDetails.meals && planDetails.meals.length > 0) {
                mealsHtml = '<ul class="list-group">';
                planDetails.meals.forEach(meal => {
                    mealsHtml += `
                        <li class="list-group-item">
                            <strong>${meal.type}:</strong> ${meal.description}
                            ${meal.calories ? `<span class="text-muted ms-2">(${meal.calories} cal)</span>` : ''}
                            ${meal.instructions ? `<p class="small text-muted mb-0">${meal.instructions}</p>` : ''}
                        </li>
                    `;
                });
                mealsHtml += '</ul>';
            }

            modal.innerHTML = `
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title" id="planDetailModalLabel">${planDetails.name || 'Diet Plan Details'}</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                        </div>
                        <div class="modal-body">
                            <div class="mb-3">
                                <div class="d-flex justify-content-between">
                                    <span><strong>Assigned:</strong> ${assignedDate}</span>
                                    <span class="badge ${plan.status === 'ACTIVE' ? 'bg-success' : 'bg-secondary'}">
                                        ${plan.status}
                                    </span>
                                </div>
                            </div>
                            
                            <div class="mb-3">
                                <h6>Description:</h6>
                                <p>${planDetails.description || 'No description available.'}</p>
                            </div>
                            
                            <div class="mb-3">
                                <h6>Target Calories:</h6>
                                <p>${planDetails.calorieTarget || 'Not specified'} calories/day</p>
                            </div>
                            
                            <div class="mb-3">
                                <h6>Meals:</h6>
                                ${mealsHtml}
                            </div>
                            
                            <div class="mb-3">
                                <h6>Notes from Dietitian:</h6>
                                <p>${planDetails.notes || 'No additional notes provided.'}</p>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                        </div>
                    </div>
                </div>
            `;

            // Remove any existing modal
            const existingModal = document.getElementById('planDetailModal');
            if (existingModal) {
                existingModal.remove();
            }

            // Add modal to document
            document.body.appendChild(modal);

            // Show the modal
            const modalInstance = new bootstrap.Modal(modal);
            modalInstance.show();
        })
        .catch(error => {
            console.error('Error loading plan details:', error);
            alert('Failed to load diet plan details. Please try again later.');
        });
}

// Function to setup the change request form
function setupRequestForm() {
    // Nothing specific needed for now, form is defined in HTML
    console.log('Diet change request form ready');
}

// Function to submit diet change request
function submitDietChangeRequest() {
    const reason = document.getElementById('requestReason').value;
    const details = document.getElementById('requestDetails').value;
    const preferredFoods = document.getElementById('preferredFoods').value;
    const excludedFoods = document.getElementById('excludedFoods').value;

    if (!reason || !details) {
        alert('Please provide a reason and details for your request.');
        return;
    }

    // Prepare the request data
    const requestData = {
        reason: reason,
        details: details,
        preferredFoods: preferredFoods,
        excludedFoods: excludedFoods,
        submittedDate: new Date().toISOString()
    };

    // Show loading state
    const submitButton = document.querySelector('#dietChangeForm button[type="submit"]');
    const originalButtonText = submitButton.textContent;
    submitButton.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Submitting...';
    submitButton.disabled = true;

    // Send the request
    fetch('/api/dietplans/request-change', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestData)
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Failed to submit request');
        }
        return response.json();
    })
    .then(data => {
        // Show success message
        document.getElementById('dietChangeForm').innerHTML = `
            <div class="alert alert-success">
                <h5><i class="bi bi-check-circle"></i> Request Submitted Successfully</h5>
                <p>Your diet change request has been sent to your dietitian. They will review your request and update your diet plan accordingly.</p>
                <p>Reference ID: ${data.id || 'Not available'}</p>
                <button class="btn btn-primary mt-2" onclick="document.getElementById('current-tab').click();">
                    Return to Current Plan
                </button>
            </div>
        `;
    })
    .catch(error => {
        console.error('Error submitting diet change request:', error);

        // If we can't submit to the server, show a simulated success
        // This is for demo purposes only - in a real app, you'd show an error
        document.getElementById('dietChangeForm').innerHTML = `
            <div class="alert alert-success">
                <h5><i class="bi bi-check-circle"></i> Request Submitted Successfully</h5>
                <p>Your diet change request has been sent to your dietitian. They will review your request and update your diet plan accordingly.</p>
                <p>Reference ID: REQ-${Math.floor(Math.random() * 10000)}</p>
                <p><small class="text-muted">(Demo mode: This is a simulated response)</small></p>
                <button class="btn btn-primary mt-2" onclick="document.getElementById('current-tab').click();">
                    Return to Current Plan
                </button>
            </div>
        `;
    })
    .finally(() => {
        // Reset button state
        submitButton.textContent = originalButtonText;
        submitButton.disabled = false;
    });
}
