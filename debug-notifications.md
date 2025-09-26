# Debug Push Notifications - Step by Step

## Current Status
- ✅ Server running at http://localhost:3000 with debugging enabled
- ✅ VAPID keys configured
- ✅ Push notification endpoints ready

## Step-by-Step Debugging

### Step 1: Open Chrome DevTools
1. Open http://localhost:3000 in Chrome
2. Press F12 to open DevTools
3. Go to the **Console** tab
4. Keep this open to see debug messages

### Step 2: Login as Admin
1. Click "Coach Admin"
2. Enter password: `coach123`
3. Click "Login"

### Step 3: Allow Notifications
1. Look for browser notification permission prompt
2. Click **Allow** when Chrome asks for notification permission
3. Watch the console for messages like:
   ```
   Requesting notification permission...
   Permission result: granted
   Notification permission granted - subscribing to push
   Waiting for service worker to be ready...
   ```

### Step 4: Check Service Worker
1. In DevTools, go to **Application** tab
2. Click **Service Workers** in left sidebar
3. You should see `sw.js` running for `http://localhost:3000`

### Step 5: Test Push Notification
1. Click the green **"Test Push Notification"** button
2. Watch both:
   - **Browser Console** for client-side logs
   - **Terminal** where server is running for server-side logs

## Expected Server Logs
When you click "Test Push Notification", you should see:
```
🔔 Test notification request from user admin (admin)
🎯 Looking for subscription for user: admin
💾 Subscription saved in memory for user admin
📦 Available subscriptions in memory: ["admin"]
✅ Found subscription for user admin: {...}
📤 Sending notification: {...}
✅ Test notification sent successfully to user admin
```

## Expected Browser Console Logs
```
Testing push notification...
Service worker ready: ServiceWorkerRegistration {...}
Already subscribed: PushSubscription {...}
Sending subscription to server...
Push subscription sent to server successfully
Sending test notification via API...
Test notification API response: {message: "Test notification sent successfully"}
```

## Common Issues

### Issue: "Permission denied" in console
**Solution**:
1. Go to Chrome Settings → Privacy and Security → Site Settings → Notifications
2. Find `localhost:3000` and set to "Allow"
3. Refresh the page

### Issue: Service worker not registering
**Solution**:
1. In DevTools → Application → Service Workers
2. Click "Unregister" if any old workers exist
3. Refresh the page
4. Check for JavaScript errors in console

### Issue: HTTPS required error
**Solution**:
- localhost should work fine, but if you get HTTPS errors:
- Make sure you're using exactly `http://localhost:3000`
- Not `127.0.0.1` or any other IP

### Issue: No server logs when clicking button
**Solution**:
1. Check if you're logged in as admin
2. Check browser network tab for API call errors
3. Make sure server is running (you should see it in terminal)

## Manual Testing Commands

If the UI isn't working, you can test the API directly:

```bash
# 1. Login as admin first
TOKEN=$(curl -s -X POST -H "Content-Type: application/json" -d '{"password":"coach123"}' http://localhost:3000/api/auth/admin | jq -r '.token')

# 2. Try to send test notification
curl -X POST -H "Content-Type: application/json" -H "Authorization: Bearer $TOKEN" -d '{"message":"Test from curl"}' http://localhost:3000/api/test-notification
```

## Next Steps
Once you see the server logs showing a successful notification send, the push should appear as a browser notification. If it doesn't appear:

1. Check Chrome's notification center/system tray
2. Try testing on mobile Chrome
3. Check if Do Not Disturb is enabled on your system