# TrainMore - BJJ Training Attendance PWA

A mobile-first Progressive Web App for BJJ coaches to manage training schedules and track student attendance with push notifications.

## 🚀 Current Status

✅ **Completed:**
- Basic project structure and files
- HTML structure for admin and student interfaces
- Database schema for PlanetScale MySQL
- Backend API endpoints with Node.js/Express
- Frontend JavaScript application with API integration
- Authentication system (basic implementation)
- Service Worker for PWA functionality
- PWA Manifest for installability

## 🛠️ Tech Stack

- **Frontend**: HTML, CSS, Vanilla JavaScript, Tailwind CSS
- **Backend**: Node.js, Express
- **Database**: MySQL (PlanetScale ready)
- **PWA Features**: Service Worker, Web Push API
- **Authentication**: JWT tokens

## 📁 Project Structure

```
trainmore/
├── index.html              # Main PWA interface
├── manifest.json           # PWA manifest
├── sw.js                  # Service worker
├── server.js              # Node.js backend
├── package.json           # Dependencies
├── css/
│   └── styles.css         # Custom styles
├── js/
│   └── app.js            # Frontend application logic
├── database/
│   └── schema.sql        # Database schema
├── api/                  # API endpoints (handled by server.js)
└── icons/               # PWA icons
```

## 🔧 Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Setup
Copy `.env.example` to `.env` and configure:
```bash
cp .env.example .env
```

### 3. Database Setup (PlanetScale)
- Create a PlanetScale database
- Run the schema from `database/schema.sql`
- Update `.env` with connection details

### 4. Start the Application
```bash
npm start
```

The app will be available at `http://localhost:3000`

## 🎯 Core Features

### Admin (Coach) Features:
- Password-protected login
- Create training sessions with date/time, duration, and teaser
- View attendance count for each session
- Schedule automatic notifications

### Student Features:
- Simple registration with name and email
- View upcoming training sessions
- Respond to attendance (Yes/No) directly from notifications
- Install as PWA on mobile devices

### Push Notifications:
- Automatic reminders 4 hours before training
- Interactive notification buttons for quick response
- Background sync for offline responses

## 📱 PWA Features

- **Installable**: Add to home screen on mobile devices
- **Offline Ready**: Service worker caches essential resources
- **Push Notifications**: Timely training reminders
- **Responsive**: Mobile-first design

## 🔐 Authentication

- **Admin**: Simple password authentication (`coach123` for development)
- **Students**: Email-based registration with JWT tokens
- **Token Storage**: Local storage with automatic refresh

## 📋 API Endpoints

```
GET  /api/health              # Health check
POST /api/auth/admin          # Admin login
POST /api/auth/student        # Student registration
GET  /api/sessions            # Get all sessions
POST /api/sessions            # Create session (admin only)
POST /api/attendance          # Update attendance status
POST /api/subscribe           # Push notification subscription
```

## 🚧 Next Steps

1. **Enhanced UI**: Improve Tailwind CSS styling and responsive design
2. **Push Notifications**: Implement VAPID keys and notification scheduling
3. **Advanced Features**:
   - Session editing/cancellation
   - Student management
   - Attendance history
   - Export functionality
4. **Production Setup**:
   - Environment-specific configurations
   - SSL certificates
   - Database migrations
   - Error handling and logging

## 🎨 Customization

- **Colors**: Update theme colors in `manifest.json` and CSS
- **Icons**: Replace placeholder icons in `/icons/` directory
- **Branding**: Update app name and descriptions throughout

## 🤝 Contributing

We welcome contributions! This is an open-source project under the Apache License 2.0.

### How to Contribute:
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Setup:
1. Clone the repository
2. Run `npm install`
3. Copy `.env.example` to `.env`
4. Run `npm start`

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/trainmore-app/trainmore/issues)
- **Discussions**: [GitHub Discussions](https://github.com/trainmore-app/trainmore/discussions)
- **Documentation**: Check the development logs and API responses for debugging

## 🏗️ Development Status

Currently in active development with:
- ✅ Core PWA functionality complete
- ✅ API endpoints working
- ✅ Basic authentication implemented
- 🚧 Push notifications in progress
- 🚧 Enhanced UI styling
- 📋 PlanetScale integration ready

## 📄 License

This project is licensed under the Apache License 2.0 - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built for the BJJ community
- Designed with mobile-first principles
- Focused on simplicity and reliability

---

**Ready for PlanetScale database integration and production deployment!**