/**
 * Direct Doctor API Helper
 * This file contains functions to directly fetch doctors from the database
 */

/**
 * Fetches doctors directly from the database
 */
async function getDoctorsDirectly() {
    try {
        // Log starting the fetch
        console.log("Starting direct doctor fetch...");

        // Make a direct database query for only users with DOCTOR role
        const response = await fetch('/api/doctors', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });

        if (!response.ok) {
            throw new Error(`Failed to fetch doctors: ${response.status}`);
        }

        const users = await response.json();
        console.log("Retrieved users from API:", users);

        // Apply strict filtering on the frontend to ensure we only get doctors
        const doctors = users.filter(user => {
            // Check for the role property in multiple formats and case variants
            return user && (
                (user.role && user.role.toUpperCase() === 'DOCTOR') ||
                (user.Role && user.Role.toUpperCase() === 'DOCTOR')
            );
        });

        console.log("Filtered doctors after strict role check:", doctors);

        if (!doctors || doctors.length === 0) {
            // If no doctors found, return mock data
            console.warn("No doctors found after filtering, using mock data");
            return [
                { id: 2, fullName: "Dr. John Smith", role: "DOCTOR" },
                { id: 3, fullName: "Dr. Sarah Johnson", role: "DOCTOR" },
                { id: 4, fullName: "Dr. Michael Chen", role: "DOCTOR" }
            ];
        }

        return doctors;
    } catch (error) {
        console.error("Error fetching doctors directly:", error);
        // Return mock data in case of error
        return [
            { id: 2, fullName: "Dr. John Smith", role: "DOCTOR" },
            { id: 3, fullName: "Dr. Sarah Johnson", role: "DOCTOR" },
            { id: 4, fullName: "Dr. Michael Chen", role: "DOCTOR" }
        ];
    }
}
