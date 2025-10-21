/**
 * Notification Manager for FitVital Hub
 * Handles displaying and managing notifications for users
 */
class NotificationManager {
    constructor() {
        this.notifications = [];
        this.notificationContainerId = 'notificationCenter';
        this.storageKey = 'fvh_notifications';
        this.notificationBadgeId = 'notificationBadge';
        this.maxNotifications = 20; // Maximum number of notifications to store
        this.init();
    }

    init() {
        // Load existing notifications from local storage
        this.loadNotifications();

        // Create notification container if it doesn't exist
        this.createNotificationContainer();

        // Update notification badge count
        this.updateNotificationBadge();
    }

    // Create the notification container in the DOM
    createNotificationContainer() {
        if (!document.getElementById(this.notificationContainerId)) {
            const container = document.createElement('div');
            container.id = this.notificationContainerId;
            container.className = 'position-fixed top-0 end-0 p-3';
            container.style.zIndex = "1100";
            document.body.appendChild(container);
        }
    }

    // Load notifications from local storage
    loadNotifications() {
        const storedNotifications = localStorage.getItem(this.storageKey);
        if (storedNotifications) {
            try {
                this.notifications = JSON.parse(storedNotifications);
            } catch (e) {
                console.error('Error loading notifications', e);
                this.notifications = [];
            }
        }
    }

    // Save notifications to local storage
    saveNotifications() {
        localStorage.setItem(this.storageKey, JSON.stringify(this.notifications));
    }

    // Add a new notification
    addNotification(title, message, type = 'info', relatedId = null) {
        const notification = {
            id: Date.now() + Math.random().toString(36).substring(2, 9),
            title,
            message,
            type,
            relatedId,
            timestamp: new Date().toISOString(),
            read: false
        };

        // Add to beginning of array
        this.notifications.unshift(notification);

        // Limit the number of stored notifications
        if (this.notifications.length > this.maxNotifications) {
            this.notifications = this.notifications.slice(0, this.maxNotifications);
        }

        // Save to local storage
        this.saveNotifications();

        // Update badge
        this.updateNotificationBadge();

        // Show toast notification
        this.showToast(notification);

        // Return the new notification
        return notification;
    }

    // Show toast notification
    showToast(notification) {
        const toastElement = document.createElement('div');
        toastElement.className = `toast align-items-center border-0 show`;
        toastElement.setAttribute('role', 'alert');
        toastElement.setAttribute('aria-live', 'assertive');
        toastElement.setAttribute('aria-atomic', 'true');
        toastElement.dataset.notificationId = notification.id;

        // Set background color based on type
        switch (notification.type) {
            case 'success':
                toastElement.classList.add('bg-success', 'text-white');
                break;
            case 'warning':
                toastElement.classList.add('bg-warning', 'text-dark');
                break;
            case 'danger':
                toastElement.classList.add('bg-danger', 'text-white');
                break;
            case 'appointment':
                toastElement.classList.add('bg-primary', 'text-white');
                break;
            default:
                toastElement.classList.add('bg-info', 'text-white');
        }

        // Toast content
        toastElement.innerHTML = `
            <div class="d-flex">
                <div class="toast-body">
                    <strong>${notification.title}</strong>
                    <div>${notification.message}</div>
                </div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
            </div>
        `;

        // Append to container
        const container = document.getElementById(this.notificationContainerId);
        container.appendChild(toastElement);

        // Create Bootstrap Toast instance
        const toast = new bootstrap.Toast(toastElement, {
            delay: 5000,
            autohide: true
        });

        // Show toast
        toast.show();

        // Remove element when hidden
        toastElement.addEventListener('hidden.bs.toast', function() {
            toastElement.remove();
        });

        // Mark as read when clicked
        toastElement.addEventListener('click', () => {
            this.markAsRead(notification.id);
        });
    }

    // Mark notification as read
    markAsRead(id) {
        const notification = this.notifications.find(n => n.id === id);
        if (notification) {
            notification.read = true;
            this.saveNotifications();
            this.updateNotificationBadge();
        }
    }

    // Mark all notifications as read
    markAllAsRead() {
        this.notifications.forEach(notification => {
            notification.read = true;
        });
        this.saveNotifications();
        this.updateNotificationBadge();
    }

    // Get unread notifications
    getUnreadNotifications() {
        return this.notifications.filter(n => !n.read);
    }

    // Update notification badge count
    updateNotificationBadge() {
        const badge = document.getElementById(this.notificationBadgeId);
        if (badge) {
            const unreadCount = this.getUnreadNotifications().length;
            badge.textContent = unreadCount;
            badge.style.display = unreadCount > 0 ? 'inline-block' : 'none';
        }
    }

    // Get all notifications
    getAllNotifications() {
        return this.notifications;
    }

    // Clear all notifications
    clearAllNotifications() {
        this.notifications = [];
        this.saveNotifications();
        this.updateNotificationBadge();
    }

    // Create notification for new appointment
    notifyNewAppointment(appointmentData) {
        const title = "New Appointment";
        const date = new Date(appointmentData.appointmentDate);
        const formattedDate = date.toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

        const message = `${appointmentData.patient.fullName} booked an appointment for ${formattedDate}`;
        return this.addNotification(title, message, 'appointment', appointmentData.id);
    }
}

// Create global notification manager instance
const notificationManager = new NotificationManager();
