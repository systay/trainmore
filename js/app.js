/*
 * Copyright 2025 TrainMore Contributors
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// TrainMore PWA - Main Application JavaScript

class TrainMoreApp {
    constructor() {
        this.currentUser = null;
        this.sessions = [];
        this.apiBase = '/api';
        this.token = localStorage.getItem('trainmore_token');
        this.vapidPublicKey = 'BJivhm0KLnKLY8TWUuzDuJgmrcUbUK5IOH-CpvIL7XAbHXqJJzCir8OzXa7r93ZZCA2zT0lbnS8J5O91gaxfiM8';
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.checkAuth();
        this.hideLoading();
    }

    setupEventListeners() {
        // Login buttons
        document.getElementById('studentLogin').addEventListener('click', () => {
            this.showStudentModal();
        });

        document.getElementById('adminLogin').addEventListener('click', () => {
            this.showAdminModal();
        });

        // Modal close buttons
        document.getElementById('closeAdminModal').addEventListener('click', () => {
            this.hideAdminModal();
        });

        document.getElementById('closeStudentModal').addEventListener('click', () => {
            this.hideStudentModal();
        });

        document.getElementById('closeSessionModal').addEventListener('click', () => {
            this.hideSessionModal();
        });

        // Forms
        document.getElementById('adminLoginForm').addEventListener('submit', (e) => {
            this.handleAdminLogin(e);
        });

        document.getElementById('studentRegForm').addEventListener('submit', (e) => {
            this.handleStudentRegistration(e);
        });

        document.getElementById('addSessionForm').addEventListener('submit', (e) => {
            this.handleAddSession(e);
        });

        // Logout buttons
        document.getElementById('studentLogout').addEventListener('click', () => {
            this.logout();
        });

        document.getElementById('adminLogout').addEventListener('click', () => {
            this.logout();
        });

        // Add session button
        document.getElementById('addSessionBtn').addEventListener('click', () => {
            this.showSessionModal();
        });

        // Test notification button
        document.getElementById('testNotificationBtn').addEventListener('click', () => {
            this.testPushNotification();
        });

        // Debug notification button
        document.getElementById('debugNotificationBtn').addEventListener('click', () => {
            this.debugNotifications();
        });

        // Modal click outside to close
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('bg-opacity-50')) {
                this.hideAllModals();
            }
        });
    }

    checkAuth() {
        const user = localStorage.getItem('trainmore_user');
        if (user && this.token) {
            this.currentUser = JSON.parse(user);
            this.showDashboard();
        } else {
            this.showLanding();
        }
    }

    hideLoading() {
        document.getElementById('loading').classList.add('hidden');
    }

    showLanding() {
        this.hideAllViews();
        document.getElementById('landing').classList.remove('hidden');
    }

    showStudentDashboard() {
        this.hideAllViews();
        document.getElementById('studentDashboard').classList.remove('hidden');
        document.getElementById('studentWelcome').textContent = `Welcome back, ${this.currentUser.name}`;
        this.loadStudentSessions();
    }

    showAdminDashboard() {
        this.hideAllViews();
        document.getElementById('adminDashboard').classList.remove('hidden');
        this.loadAdminSessions();
    }

    showDashboard() {
        if (this.currentUser.role === 'admin') {
            this.showAdminDashboard();
        } else {
            this.showStudentDashboard();
        }
    }

    hideAllViews() {
        document.getElementById('landing').classList.add('hidden');
        document.getElementById('studentDashboard').classList.add('hidden');
        document.getElementById('adminDashboard').classList.add('hidden');
    }

    showStudentModal() {
        document.getElementById('studentModal').classList.remove('hidden');
    }

    hideStudentModal() {
        document.getElementById('studentModal').classList.add('hidden');
        document.getElementById('studentRegForm').reset();
    }

    showAdminModal() {
        document.getElementById('adminModal').classList.remove('hidden');
        document.getElementById('adminPassword').focus();
    }

    hideAdminModal() {
        document.getElementById('adminModal').classList.add('hidden');
        document.getElementById('adminLoginForm').reset();
    }

    showSessionModal() {
        document.getElementById('addSessionModal').classList.remove('hidden');
        // Set default date to tomorrow at 18:00
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(18, 0, 0, 0);
        document.getElementById('sessionDateTime').value = tomorrow.toISOString().slice(0, 16);
    }

    hideSessionModal() {
        document.getElementById('addSessionModal').classList.add('hidden');
        document.getElementById('addSessionForm').reset();
    }

    hideAllModals() {
        this.hideStudentModal();
        this.hideAdminModal();
        this.hideSessionModal();
    }

    // API Helper methods
    async apiCall(endpoint, options = {}) {
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...(this.token && { 'Authorization': `Bearer ${this.token}` }),
                ...options.headers
            },
            ...options
        };

        if (config.body && typeof config.body === 'object') {
            config.body = JSON.stringify(config.body);
        }

        try {
            const response = await fetch(`${this.apiBase}${endpoint}`, config);

            if (!response.ok) {
                throw new Error(`API Error: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('API call failed:', error);
            throw error;
        }
    }

    async handleAdminLogin(e) {
        e.preventDefault();
        const password = document.getElementById('adminPassword').value;

        try {
            const response = await this.apiCall('/auth/admin', {
                method: 'POST',
                body: { password }
            });

            this.token = response.token;
            this.currentUser = response.user;

            localStorage.setItem('trainmore_token', this.token);
            localStorage.setItem('trainmore_user', JSON.stringify(this.currentUser));

            this.hideAdminModal();
            this.showAdminDashboard();
            this.requestNotificationPermission();
        } catch (error) {
            this.showError('Invalid password');
        }
    }

    async handleStudentRegistration(e) {
        e.preventDefault();
        const name = document.getElementById('studentName').value;
        const email = document.getElementById('studentEmail').value;

        try {
            const response = await this.apiCall('/auth/student', {
                method: 'POST',
                body: { name, email }
            });

            this.token = response.token;
            this.currentUser = response.user;

            localStorage.setItem('trainmore_token', this.token);
            localStorage.setItem('trainmore_user', JSON.stringify(this.currentUser));

            this.hideStudentModal();
            this.showStudentDashboard();
            this.requestNotificationPermission();
        } catch (error) {
            this.showError('Registration failed');
        }
    }

    async handleAddSession(e) {
        e.preventDefault();
        const dateTime = document.getElementById('sessionDateTime').value;
        const duration = document.getElementById('sessionDuration').value;
        const teaser = document.getElementById('sessionTeaser').value;

        try {
            const response = await this.apiCall('/sessions', {
                method: 'POST',
                body: {
                    dateTime,
                    duration: parseInt(duration),
                    teaser
                }
            });

            this.hideSessionModal();
            this.loadAdminSessions();
            this.showError('Session created successfully!');
        } catch (error) {
            this.showError('Failed to create session');
        }
    }

    async loadStudentSessions() {
        try {
            const sessions = await this.apiCall('/sessions');
            this.sessions = sessions;

            const container = document.getElementById('upcomingSessions');
            const noSessions = document.getElementById('noSessions');

            if (sessions.length === 0) {
                container.innerHTML = '';
                noSessions.classList.remove('hidden');
                return;
            }

            noSessions.classList.add('hidden');
            container.innerHTML = sessions.map(session => this.renderStudentSession(session)).join('');

            // Add event listeners for status buttons
            container.querySelectorAll('.status-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const sessionId = e.target.dataset.sessionId;
                    const status = e.target.dataset.status;
                    this.updateAttendanceStatus(sessionId, status);
                });
            });
        } catch (error) {
            console.error('Failed to load sessions:', error);
            this.showError('Failed to load sessions');
        }
    }

    async loadAdminSessions() {
        try {
            const sessions = await this.apiCall('/sessions');
            this.sessions = sessions;

            const container = document.getElementById('adminSessions');
            const noSessions = document.getElementById('noAdminSessions');

            if (sessions.length === 0) {
                container.innerHTML = '';
                noSessions.classList.remove('hidden');
                return;
            }

            noSessions.classList.add('hidden');
            container.innerHTML = sessions.map(session => this.renderAdminSession(session)).join('');
        } catch (error) {
            console.error('Failed to load sessions:', error);
            this.showError('Failed to load sessions');
        }
    }

    renderStudentSession(session) {
        const date = new Date(session.date_time);
        const userStatus = this.getUserAttendanceStatus(session.id);
        const statusClass = userStatus || 'undecided';

        return `
            <div class="session-card ${statusClass} bg-white rounded-lg p-4 shadow-sm border">
                <div class="flex justify-between items-start mb-3">
                    <div>
                        <h3 class="font-semibold text-lg">${this.formatDate(date)}</h3>
                        <p class="text-gray-600">${this.formatTime(date)} • ${session.duration_minutes} min</p>
                    </div>
                    <div class="text-right">
                        <span class="text-xs px-2 py-1 rounded-full ${this.getStatusBadgeClass(statusClass)}">
                            ${this.getStatusText(statusClass)}
                        </span>
                    </div>
                </div>

                <div class="mb-4">
                    <p class="text-gray-700 italic">"${session.teaser}"</p>
                </div>

                <div class="flex space-x-2">
                    <button class="status-btn flex-1 py-2 px-3 rounded-md text-sm font-medium ${userStatus === 'attending' ? 'attending' : 'bg-gray-200 text-gray-700'}"
                            data-session-id="${session.id}" data-status="attending">
                        ✅ I'm Coming
                    </button>
                    <button class="status-btn flex-1 py-2 px-3 rounded-md text-sm font-medium ${userStatus === 'not-attending' ? 'not-attending' : 'bg-gray-200 text-gray-700'}"
                            data-session-id="${session.id}" data-status="not-attending">
                        ❌ Can't Make It
                    </button>
                </div>
            </div>
        `;
    }

    renderAdminSession(session) {
        const date = new Date(session.date_time);
        const attendingCount = session.attending_count || 0;

        return `
            <div class="bg-white rounded-lg p-4 shadow-sm border">
                <div class="flex justify-between items-start mb-3">
                    <div>
                        <h3 class="font-semibold text-lg">${this.formatDate(date)}</h3>
                        <p class="text-gray-600">${this.formatTime(date)} • ${session.duration_minutes} min</p>
                    </div>
                    <div class="text-right">
                        <span class="text-sm text-blue-600 font-medium">
                            ${attendingCount} attending
                        </span>
                    </div>
                </div>

                <div class="mb-4">
                    <p class="text-gray-700 italic">"${session.teaser}"</p>
                </div>

                <div class="flex justify-between items-center">
                    <button class="text-blue-600 hover:text-blue-800 text-sm font-medium">
                        View Details
                    </button>
                    <button class="text-red-600 hover:text-red-800 text-sm">
                        Delete
                    </button>
                </div>
            </div>
        `;
    }

    getUserAttendanceStatus(sessionId) {
        const sessions = JSON.parse(localStorage.getItem('trainmore_sessions') || '[]');
        const session = sessions.find(s => s.id === sessionId);
        if (!session) return 'undecided';

        const attendee = session.attendees?.find(a => a.userId === this.currentUser.id);
        return attendee ? attendee.status : 'undecided';
    }

    async updateAttendanceStatus(sessionId, status) {
        try {
            await this.apiCall('/attendance', {
                method: 'POST',
                body: {
                    sessionId,
                    status
                }
            });

            // Refresh the sessions to show updated status
            this.loadStudentSessions();
        } catch (error) {
            console.error('Failed to update attendance:', error);
            this.showError('Failed to update attendance');
        }
    }

    getStatusBadgeClass(status) {
        switch(status) {
            case 'attending': return 'bg-green-100 text-green-800';
            case 'not-attending': return 'bg-red-100 text-red-800';
            default: return 'bg-yellow-100 text-yellow-800';
        }
    }

    getStatusText(status) {
        switch(status) {
            case 'attending': return 'Going';
            case 'not-attending': return 'Not going';
            default: return 'Undecided';
        }
    }

    formatDate(date) {
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        if (date.toDateString() === today.toDateString()) {
            return 'Today';
        } else if (date.toDateString() === tomorrow.toDateString()) {
            return 'Tomorrow';
        } else {
            return date.toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric'
            });
        }
    }

    formatTime(date) {
        return date.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        });
    }

    async requestNotificationPermission() {
        if ('Notification' in window && 'serviceWorker' in navigator) {
            console.log('Requesting notification permission...');
            const permission = await Notification.requestPermission();
            console.log('Permission result:', permission);

            if (permission === 'granted') {
                console.log('Notification permission granted - subscribing to push');
                await this.subscribeToPushNotifications();
            } else {
                console.log('Notification permission denied');
                alert('Please enable notifications to receive training reminders!');
            }
        } else {
            console.log('Browser does not support notifications or service workers');
        }
    }

    async subscribeToPushNotifications() {
        try {
            console.log('Waiting for service worker to be ready...');
            const registration = await navigator.serviceWorker.ready;
            console.log('Service worker ready:', registration);

            // Check if already subscribed
            const existingSubscription = await registration.pushManager.getSubscription();
            if (existingSubscription) {
                console.log('Already subscribed:', existingSubscription);
                // Send existing subscription to server
                await this.apiCall('/subscribe', {
                    method: 'POST',
                    body: existingSubscription
                });
                return;
            }

            // Convert VAPID key to Uint8Array
            console.log('Converting VAPID key...');
            const vapidKeyArray = this.urlBase64ToUint8Array(this.vapidPublicKey);

            // Subscribe to push notifications
            console.log('Subscribing to push notifications...');
            const subscription = await registration.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: vapidKeyArray
            });

            console.log('Push subscription successful:', subscription);

            // Send subscription to server
            console.log('Sending subscription to server...');
            await this.apiCall('/subscribe', {
                method: 'POST',
                body: subscription
            });

            console.log('Push subscription sent to server successfully');
        } catch (error) {
            console.error('Failed to subscribe to push notifications:', error);
            alert('Failed to set up push notifications: ' + error.message);
        }
    }

    // Helper function to convert VAPID key
    urlBase64ToUint8Array(base64String) {
        const padding = '='.repeat((4 - base64String.length % 4) % 4);
        const base64 = (base64String + padding)
            .replace(/-/g, '+')
            .replace(/_/g, '/');

        const rawData = window.atob(base64);
        const outputArray = new Uint8Array(rawData.length);

        for (let i = 0; i < rawData.length; ++i) {
            outputArray[i] = rawData.charCodeAt(i);
        }
        return outputArray;
    }

    scheduleNotification(session) {
        // For now, just log the notification scheduling
        // In production, this would involve server-side scheduling
        const notificationTime = new Date(session.dateTime);
        notificationTime.setHours(notificationTime.getHours() - 4);

        console.log(`Would schedule notification for ${notificationTime.toISOString()}`);
        console.log(`Message: "BJJ training today at ${this.formatTime(new Date(session.dateTime))}! ${session.teaser}"`);
    }

    async debugNotifications() {
        console.log('=== NOTIFICATION DEBUG START ===');

        // Check browser support
        console.log('1. Browser support:');
        console.log('  - Notification API:', 'Notification' in window);
        console.log('  - Service Worker API:', 'serviceWorker' in navigator);
        console.log('  - Push Manager API:', 'PushManager' in window);

        // Check notification permission
        console.log('2. Notification permission:', Notification.permission);

        try {
            // Check service worker
            console.log('3. Service worker status:');
            const registration = await navigator.serviceWorker.ready;
            console.log('  - Registration:', registration);
            console.log('  - State:', registration.active?.state);

            // Check push subscription
            console.log('4. Push subscription:');
            const subscription = await registration.pushManager.getSubscription();
            console.log('  - Has subscription:', !!subscription);
            if (subscription) {
                console.log('  - Subscription:', subscription);
                console.log('  - Endpoint:', subscription.endpoint);
            }

        } catch (error) {
            console.error('Debug error:', error);
        }

        console.log('=== NOTIFICATION DEBUG END ===');
        alert('Debug info logged to console. Check browser console (F12) for details.');
    }

    async testPushNotification() {
        try {
            console.log('Testing push notification...');

            // First check if we have notification permission
            if (Notification.permission !== 'granted') {
                alert('Please allow notifications first!');
                await this.requestNotificationPermission();
                return;
            }

            // Check if we have a push subscription
            const registration = await navigator.serviceWorker.ready;
            const subscription = await registration.pushManager.getSubscription();

            if (!subscription) {
                console.log('No push subscription found, creating one...');
                await this.subscribeToPushNotifications();
                return;
            }

            console.log('Sending test notification via API...');
            const response = await this.apiCall('/test-notification', {
                method: 'POST',
                body: {
                    message: 'This is a test push notification from TrainMore! 🥋'
                }
            });

            console.log('Test notification API response:', response);
            alert('Test notification sent! Check your device for the push notification.');
        } catch (error) {
            console.error('Failed to send test notification:', error);
            if (error.message.includes('404')) {
                alert('No push subscription found. Please refresh the page and allow notifications.');
            } else {
                alert('Failed to send test notification: ' + error.message);
            }
        }
    }

    logout() {
        localStorage.removeItem('trainmore_user');
        localStorage.removeItem('trainmore_token');
        this.currentUser = null;
        this.token = null;
        this.showLanding();
    }

    showError(message) {
        // Simple error display - could be enhanced with toast notifications
        alert(message);
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.trainMoreApp = new TrainMoreApp();
});