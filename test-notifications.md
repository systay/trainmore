# Testing Push Notifications

## Prerequisites
1. The TrainMore server is running at http://localhost:3000
2. You're using a modern browser (Chrome, Firefox, Safari, Edge)
3. You have granted notification permissions

## Test Steps

### Step 1: Open the Application
1. Open http://localhost:3000 in your browser
2. You should see the TrainMore landing page

### Step 2: Login as Admin
1. Click "Coach Admin"
2. Enter password: `coach123`
3. Click "Login"
4. You should see the admin dashboard with a green "Test Push Notification" button

### Step 3: Enable Notifications
1. When prompted, click "Allow" for notifications
2. The browser should show a permission dialog
3. Grant permission to receive notifications

### Step 4: Test Push Notification
1. Click the "Test Push Notification" button
2. You should see an alert saying "Test notification sent!"
3. A push notification should appear on your device with:
   - Title: "TrainMore Test Notification"
   - Body: "This is a test push notification from TrainMore! 🥋"

### Step 5: Test Student Registration and Notifications
1. Open a new incognito/private window
2. Go to http://localhost:3000
3. Click "Student Access"
4. Enter your name and email
5. Click "Register"
6. Allow notifications when prompted
7. You should see the student dashboard

### Expected Results
- ✅ Admin can send test notifications
- ✅ Students can register and receive notifications
- ✅ Push notifications appear with interactive buttons
- ✅ Service worker handles notification clicks

## Troubleshooting

### No Notifications Appearing?
1. Check browser console for errors
2. Make sure notifications are enabled in browser settings
3. Try refreshing the page and allowing notifications again
4. Check server logs for any errors

### Permission Denied?
1. Reset notification permissions in browser settings
2. Clear site data and try again
3. Make sure you're not in private/incognito mode for the main test

### API Errors?
1. Check that the server is running
2. Look for VAPID key errors in server console
3. Verify the VAPID email format is correct

## Technical Details

### VAPID Keys
- Public Key: BJivhm0KLnKLY8TWUuzDuJgmrcUbUK5IOH-CpvIL7XAbHXqJJzCir8OzXa7r93ZZCA2zT0lbnS8J5O91gaxfiM8
- Email: andres@taylor.se

### API Endpoints Used
- `POST /api/subscribe` - Save push subscription
- `POST /api/test-notification` - Send test notification
- Service Worker handles notification display and clicks

### Browser Support
- Chrome: Full support
- Firefox: Full support
- Safari: iOS 16.4+ and macOS 13+
- Edge: Full support