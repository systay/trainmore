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

const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const webpush = require('web-push');
const cron = require('node-cron');
const path = require('path');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Database connection
let dbConfig;

if (process.env.DATABASE_URL) {
    // Use PlanetScale DATABASE_URL format
    dbConfig = {
        uri: process.env.DATABASE_URL
    };
} else {
    // Fallback to individual environment variables
    dbConfig = {
        host: process.env.DATABASE_HOST,
        user: process.env.DATABASE_USERNAME,
        password: process.env.DATABASE_PASSWORD,
        database: process.env.DATABASE_NAME,
        ssl: process.env.DATABASE_SSL_CA ? {
            ca: process.env.DATABASE_SSL_CA
        } : false
    };
}

let db;

async function connectDB() {
    try {
        if (process.env.DATABASE_URL) {
            // Connect using DATABASE_URL
            db = await mysql.createConnection(process.env.DATABASE_URL);
            console.log('Connected to PlanetScale database via DATABASE_URL');
        } else if (dbConfig.host) {
            // Connect using individual config
            db = await mysql.createConnection(dbConfig);
            console.log('Connected to database via config');
        } else {
            throw new Error('No database configuration found');
        }
    } catch (error) {
        console.error('Database connection failed:', error);
        // For development, we'll use a simple fallback
        console.log('Using local storage fallback for development');
    }
}

// Web Push setup
if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
    webpush.setVapidDetails(
        process.env.VAPID_EMAIL,
        process.env.VAPID_PUBLIC_KEY,
        process.env.VAPID_PRIVATE_KEY
    );
}

// Auth middleware
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.sendStatus(401);
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) return res.sendStatus(403);
        req.user = user;
        next();
    });
};

// Routes

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Auth routes
app.post('/api/auth/admin', async (req, res) => {
    try {
        const { password } = req.body;

        if (!password) {
            return res.status(400).json({ error: 'Password required' });
        }

        // For development, use simple comparison
        // In production, this should compare with hashed password from database
        const isValidPassword = password === 'coach123';

        if (!isValidPassword) {
            return res.status(401).json({ error: 'Invalid password' });
        }

        const token = jwt.sign(
            { id: 'admin', role: 'admin' },
            process.env.JWT_SECRET || 'fallback-secret',
            { expiresIn: '24h' }
        );

        res.json({
            token,
            user: {
                id: 'admin',
                name: 'Coach',
                role: 'admin'
            }
        });
    } catch (error) {
        console.error('Admin auth error:', error);
        res.status(500).json({ error: 'Authentication failed' });
    }
});

app.post('/api/auth/student', async (req, res) => {
    try {
        const { name, email } = req.body;

        if (!name || !email) {
            return res.status(400).json({ error: 'Name and email required' });
        }

        const userId = Date.now().toString();

        if (db) {
            // Use database if available
            await db.execute(
                'INSERT INTO users (id, name, email, role) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE name = ?, updated_at = CURRENT_TIMESTAMP',
                [userId, name, email, 'student', name]
            );
        }

        const token = jwt.sign(
            { id: userId, email, role: 'student' },
            process.env.JWT_SECRET || 'fallback-secret',
            { expiresIn: '30d' }
        );

        res.json({
            token,
            user: {
                id: userId,
                name,
                email,
                role: 'student'
            }
        });
    } catch (error) {
        console.error('Student auth error:', error);
        res.status(500).json({ error: 'Registration failed' });
    }
});

// Session routes
app.get('/api/sessions', async (req, res) => {
    try {
        if (db) {
            const [sessions] = await db.execute(`
                SELECT s.*,
                       COUNT(a.id) as total_responses,
                       SUM(CASE WHEN a.status = 'attending' THEN 1 ELSE 0 END) as attending_count
                FROM sessions s
                LEFT JOIN attendance a ON s.id = a.session_id
                WHERE s.date_time > NOW() AND s.is_cancelled = FALSE
                GROUP BY s.id
                ORDER BY s.date_time ASC
            `);
            res.json(sessions);
        } else {
            // Fallback to local storage simulation
            res.json([]);
        }
    } catch (error) {
        console.error('Get sessions error:', error);
        res.status(500).json({ error: 'Failed to fetch sessions' });
    }
});

app.post('/api/sessions', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const { dateTime, duration, teaser } = req.body;

        if (!dateTime || !duration || !teaser) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const sessionId = Date.now().toString();

        if (db) {
            await db.execute(
                'INSERT INTO sessions (id, date_time, duration_minutes, teaser, created_by) VALUES (?, ?, ?, ?, ?)',
                [sessionId, new Date(dateTime), duration, teaser, req.user.id]
            );

            // Schedule notification
            const notificationTime = new Date(dateTime);
            notificationTime.setHours(notificationTime.getHours() - 4);

            if (notificationTime > new Date()) {
                await db.execute(
                    'INSERT INTO notification_queue (session_id, notification_type, scheduled_for) VALUES (?, ?, ?)',
                    [sessionId, 'session_reminder', notificationTime]
                );
            }
        }

        res.json({
            id: sessionId,
            dateTime,
            duration,
            teaser,
            message: 'Session created successfully'
        });
    } catch (error) {
        console.error('Create session error:', error);
        res.status(500).json({ error: 'Failed to create session' });
    }
});

// Attendance routes
app.post('/api/attendance', authenticateToken, async (req, res) => {
    try {
        const { sessionId, status } = req.body;

        if (!sessionId || !status) {
            return res.status(400).json({ error: 'Session ID and status required' });
        }

        if (!['attending', 'not-attending', 'undecided'].includes(status)) {
            return res.status(400).json({ error: 'Invalid status' });
        }

        if (db) {
            await db.execute(`
                INSERT INTO attendance (session_id, user_id, status)
                VALUES (?, ?, ?)
                ON DUPLICATE KEY UPDATE status = ?, updated_at = CURRENT_TIMESTAMP
            `, [sessionId, req.user.id, status, status]);
        }

        res.json({ message: 'Attendance updated successfully' });
    } catch (error) {
        console.error('Update attendance error:', error);
        res.status(500).json({ error: 'Failed to update attendance' });
    }
});

// Push notification subscription
app.post('/api/subscribe', authenticateToken, async (req, res) => {
    try {
        const subscription = req.body;
        console.log(`💾 Saving push subscription for user ${req.user.id}:`, JSON.stringify(subscription, null, 2));

        if (db) {
            await db.execute(
                'UPDATE users SET push_subscription = ? WHERE id = ?',
                [JSON.stringify(subscription), req.user.id]
            );
        } else {
            // Store subscription in memory for testing when no database
            if (!global.subscriptions) global.subscriptions = {};
            global.subscriptions[req.user.id] = subscription;
            console.log(`💾 Subscription saved in memory for user ${req.user.id}`);
        }

        res.json({ message: 'Subscription saved successfully' });
    } catch (error) {
        console.error('Subscribe error:', error);
        res.status(500).json({ error: 'Failed to save subscription' });
    }
});

// Test push notification endpoint (admin only)
app.post('/api/test-notification', authenticateToken, async (req, res) => {
    try {
        console.log(`🔔 Test notification request from user ${req.user.id} (${req.user.role})`);

        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const { message, userId } = req.body;
        const targetUserId = userId || req.user.id;

        console.log(`🎯 Looking for subscription for user: ${targetUserId}`);

        let subscription = null;

        if (db) {
            const [users] = await db.execute(
                'SELECT push_subscription FROM users WHERE id = ?',
                [targetUserId]
            );
            if (users[0] && users[0].push_subscription) {
                subscription = JSON.parse(users[0].push_subscription);
            }
        } else {
            // Use memory storage for testing
            console.log('📦 Available subscriptions in memory:', Object.keys(global.subscriptions || {}));
            subscription = global.subscriptions?.[targetUserId];
        }

        if (!subscription) {
            console.log(`❌ No push subscription found for user ${targetUserId}`);
            return res.status(404).json({ error: `No push subscription found for user ${targetUserId}` });
        }

        console.log(`✅ Found subscription for user ${targetUserId}:`, subscription);

        const payload = {
            title: 'TrainMore Test Notification',
            body: message || 'This is a test notification from TrainMore!',
            sessionId: 'test-session',
            url: '/'
        };

        console.log(`📤 Sending notification:`, payload);
        await webpush.sendNotification(subscription, JSON.stringify(payload));

        console.log(`✅ Test notification sent successfully to user ${targetUserId}`);
        res.json({ message: 'Test notification sent successfully' });
    } catch (error) {
        console.error('❌ Test notification error:', error);
        res.status(500).json({ error: 'Failed to send test notification: ' + error.message });
    }
});

// Notification sender (cron job)
cron.schedule('*/5 * * * *', async () => {
    if (!db) return;

    try {
        const [notifications] = await db.execute(`
            SELECT nq.*, s.teaser, s.date_time, u.push_subscription
            FROM notification_queue nq
            JOIN sessions s ON nq.session_id = s.id
            LEFT JOIN users u ON nq.user_id = u.id OR nq.user_id IS NULL
            WHERE nq.status = 'pending'
            AND nq.scheduled_for <= NOW()
            AND s.is_cancelled = FALSE
        `);

        for (const notification of notifications) {
            try {
                const payload = {
                    title: 'BJJ Training Reminder!',
                    body: `Training at ${new Date(notification.date_time).toLocaleTimeString()}! ${notification.teaser}`,
                    sessionId: notification.session_id,
                    url: '/'
                };

                if (notification.push_subscription) {
                    await webpush.sendNotification(
                        JSON.parse(notification.push_subscription),
                        JSON.stringify(payload)
                    );
                }

                await db.execute(
                    'UPDATE notification_queue SET status = ?, sent_at = NOW() WHERE id = ?',
                    ['sent', notification.id]
                );

            } catch (error) {
                console.error(`Failed to send notification ${notification.id}:`, error);
                await db.execute(
                    'UPDATE notification_queue SET status = ?, retry_count = retry_count + 1, error_message = ? WHERE id = ?',
                    ['failed', error.message, notification.id]
                );
            }
        }
    } catch (error) {
        console.error('Cron job error:', error);
    }
});

// Serve the PWA
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Start server
app.listen(port, async () => {
    console.log(`TrainMore server running at http://localhost:${port}`);
    await connectDB();
});

module.exports = app;