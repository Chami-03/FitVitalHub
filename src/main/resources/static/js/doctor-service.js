/**
 * Service to handle doctor-specific API calls
 */
class DoctorService {
    /**
     * Fetches only users with DOCTOR role from the system
     * @returns {Promise<Array>} Promise resolving to an array of doctor objects
     */
    static async fetchOnlyDoctors() {
        try {
            // First try the doctors-only endpoint
            const response = await fetch('/api/doctors');
            if (!response.ok) {
                throw new Error(`Failed to fetch doctors: ${response.status}`);
            }

            const users = await response.json();
            console.log('Raw API response:', users);

            // Strict filtering to ensure only DOCTOR role users are returned
            // Check both "role" and "Role" properties (case sensitivity issues)
            const doctors = users.filter(user => {
                return user && (
                    (user.role && (user.role === 'DOCTOR' || user.role.toUpperCase() === 'DOCTOR')) ||
                    (user.Role && (user.Role === 'DOCTOR' || user.Role.toUpperCase() === 'DOCTOR'))
                );
            });

            console.log(`Filtered ${doctors.length} doctors from ${users.length} users`);

            if (doctors.length === 0) {
                console.warn('No doctors found after filtering. Raw data:', JSON.stringify(users));
            } else {
                console.log('First doctor:', doctors[0]);
            }

            return doctors;
        } catch (error) {
            console.error('Error in fetchOnlyDoctors:', error);
            return [];
        }
    }
}
