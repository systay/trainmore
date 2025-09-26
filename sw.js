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

// TrainMore Service Worker for PWA functionality

const CACHE_NAME = 'trainmore-v2';
const urlsToCache = [
    '/',
    '/index.html',
    '/css/styles.css',
    '/js/app.js',
    '/manifest.json'
    // Note: External CDN resources like Tailwind are not cached to avoid CORS issues
];

// Install event - cache resources
self.addEventListener('install', (event) => {
    console.log('Service Worker installing');
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                console.log('Caching app shell');
                return cache.addAll(urlsToCache);
            })
    );
});

// Activate event - cleanup old caches
self.addEventListener('activate', (event) => {
    console.log('Service Worker activating');
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== CACHE_NAME) {
                        console.log('Deleting old cache:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
});

// Fetch event - serve from cache, fall back to network
self.addEventListener('fetch', (event) => {
    event.respondWith(
        caches.match(event.request)
            .then((response) => {
                // Cache hit - return response
                if (response) {
                    return response;
                }

                return fetch(event.request).then((response) => {
                    // Check if we received a valid response
                    if (!response || response.status !== 200 || response.type !== 'basic') {
                        return response;
                    }

                    // Clone the response
                    const responseToCache = response.clone();

                    caches.open(CACHE_NAME)
                        .then((cache) => {
                            cache.put(event.request, responseToCache);
                        });

                    return response;
                });
            })
            .catch(() => {
                // If both cache and network fail, show offline page for navigation requests
                if (event.request.destination === 'document') {
                    return caches.match('/index.html');
                }
            })
    );
});

// Push event - handle push notifications
self.addEventListener('push', (event) => {
    console.log('Push notification received');

    let data = {};
    if (event.data) {
        data = event.data.json();
    }

    const options = {
        body: data.body || 'BJJ training reminder!',
        icon: '/icons/icon-192x192.png',
        badge: '/icons/icon-72x72.png',
        image: data.image,
        data: {
            sessionId: data.sessionId,
            url: data.url || '/'
        },
        actions: [
            {
                action: 'attend',
                title: '✅ Yes, I\'m coming',
                icon: '/icons/check.png'
            },
            {
                action: 'skip',
                title: '❌ No, not today',
                icon: '/icons/cross.png'
            }
        ],
        requireInteraction: true,
        silent: false,
        vibrate: [200, 100, 200]
    };

    event.waitUntil(
        self.registration.showNotification(data.title || 'TrainMore', options)
    );
});

// Notification click event
self.addEventListener('notificationclick', (event) => {
    console.log('Notification click received');

    event.notification.close();

    const sessionId = event.notification.data.sessionId;
    const action = event.action;

    if (action === 'attend' || action === 'skip') {
        // Handle attendance response
        const status = action === 'attend' ? 'attending' : 'not-attending';

        event.waitUntil(
            handleAttendanceResponse(sessionId, status)
                .then(() => {
                    // Optionally open the app
                    if (clients.openWindow) {
                        return clients.openWindow('/');
                    }
                })
        );
    } else {
        // Default action - open the app
        event.waitUntil(
            clients.matchAll({ type: 'window' }).then((clientList) => {
                // If app is already open, focus it
                for (const client of clientList) {
                    if (client.url === '/' && 'focus' in client) {
                        return client.focus();
                    }
                }
                // If app is not open, open it
                if (clients.openWindow) {
                    return clients.openWindow('/');
                }
            })
        );
    }
});

// Handle attendance response from notification
async function handleAttendanceResponse(sessionId, status) {
    console.log(`Updating attendance: ${sessionId} -> ${status}`);

    try {
        // For now, we'll store the response and sync it when the app opens
        // In a full implementation, this would make an API call

        const response = {
            sessionId,
            status,
            timestamp: new Date().toISOString()
        };

        // Store pending attendance updates
        const pendingUpdates = await getStoredData('pending_attendance') || [];
        pendingUpdates.push(response);
        await storeData('pending_attendance', pendingUpdates);

        // Show a confirmation notification
        await self.registration.showNotification('Response Recorded', {
            body: status === 'attending' ? 'Great! See you at training!' : 'Thanks for letting us know.',
            icon: '/icons/icon-192x192.png',
            tag: 'attendance-confirmed',
            silent: true
        });

    } catch (error) {
        console.error('Failed to handle attendance response:', error);
    }
}

// Helper functions for IndexedDB storage
async function storeData(key, data) {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open('TrainMoreDB', 1);

        request.onerror = () => reject(request.error);

        request.onupgradeneeded = (event) => {
            const db = event.target.result;
            if (!db.objectStoreNames.contains('data')) {
                db.createObjectStore('data', { keyPath: 'key' });
            }
        };

        request.onsuccess = (event) => {
            const db = event.target.result;
            const transaction = db.transaction(['data'], 'readwrite');
            const store = transaction.objectStore('data');

            store.put({ key, data });

            transaction.oncomplete = () => {
                db.close();
                resolve();
            };

            transaction.onerror = () => {
                db.close();
                reject(transaction.error);
            };
        };
    });
}

async function getStoredData(key) {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open('TrainMoreDB', 1);

        request.onerror = () => reject(request.error);

        request.onsuccess = (event) => {
            const db = event.target.result;

            if (!db.objectStoreNames.contains('data')) {
                db.close();
                resolve(null);
                return;
            }

            const transaction = db.transaction(['data'], 'readonly');
            const store = transaction.objectStore('data');
            const getRequest = store.get(key);

            getRequest.onsuccess = () => {
                db.close();
                resolve(getRequest.result ? getRequest.result.data : null);
            };

            getRequest.onerror = () => {
                db.close();
                reject(getRequest.error);
            };
        };
    });
}