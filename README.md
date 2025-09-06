# DevHIVE Unified Learning Platform

A comprehensive full-stack learning platform built with React Native (frontend) and Spring Boot (backend), featuring course management, user authentication, and an integrated development environment.

## 🚀 Features

### Frontend (React Native + Expo)

- **User Authentication**: Login/Registration with JWT
- **Course Management**: Browse and enroll in courses
- **Learning Interface**: Interactive lessons and progress tracking
- **Code Editor**: Integrated IDE for programming courses
- **Responsive Design**: Works on mobile and web

### Backend (Spring Boot)

- **RESTful API**: Complete backend services
- **User Management**: Authentication and authorization
- **Database Integration**: PostgreSQL with JPA/Hibernate
- **Security**: JWT-based authentication
- **Database Migrations**: Flyway for schema management

## 🛠️ Tech Stack

### Frontend

- **React Native** with Expo
- **React Navigation** for routing
- **AsyncStorage** for local data
- **Expo Vector Icons**

### Backend

- **Spring Boot 3.5.0**
- **Spring Security** with JWT
- **Spring Data JPA**
- **PostgreSQL** database
- **Flyway** for migrations
- **Maven** for build management

## 📁 Project Structure

```
DevHIVE-Unified/
├── frontend/                 # React Native app
│   ├── components/          # Reusable components
│   ├── screens/            # App screens
│   ├── services/           # API services
│   ├── context/            # React context
│   └── config/             # Environment config
├── backend/                # Spring Boot application
│   ├── src/main/java/     # Java source code
│   ├── src/main/resources/ # Configuration files
│   └── src/test/          # Test files
└── docs/                  # Documentation
```

## 🚀 Quick Start

### Prerequisites

- Node.js (v16 or higher)
- Java 17
- PostgreSQL
- Git

### Frontend Setup

```bash
cd frontend
npm install
npm start
```

### Backend Setup

```bash
cd backend
./mvnw spring-boot:run
```

## 🌐 Deployment

### Railway Deployment

This project is configured for easy deployment on Railway:

1. **Create Railway account** at [railway.app](https://railway.app)
2. **Connect GitHub repository**
3. **Add PostgreSQL database**
4. **Set environment variables**
5. **Deploy automatically**

See [RAILWAY_DEPLOYMENT.md](./RAILWAY_DEPLOYMENT.md) for detailed instructions.

### Environment Configuration

Update `frontend/config/environment.js` with your deployment URLs:

```javascript
production: {
  API_BASE_URL: 'https://your-railway-app.railway.app/api',
  BACKEND_URL: 'https://your-railway-app.railway.app',
}
```

## 📱 Building APK

### Prerequisites

- Expo CLI installed
- EAS CLI installed

### Build Commands

```bash
# Install EAS CLI
npm install -g @expo/eas-cli

# Login to Expo
eas login

# Configure build
eas build:configure

# Build for Android
eas build --platform android
```

## 🔧 Configuration

### Environment Variables

- `DATABASE_URL`: PostgreSQL connection string
- `JWT_SECRET`: Secret key for JWT tokens
- `PORT`: Server port (default: 8080)

### API Endpoints

- `POST /api/register` - User registration
- `POST /api/login` - User authentication
- `GET /api/validate-token` - Token validation

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

If you encounter any issues:

1. Check the [deployment guide](./RAILWAY_DEPLOYMENT.md)
2. Review the logs in Railway dashboard
3. Open an issue on GitHub

## 🔗 Links

- [Railway Deployment Guide](./RAILWAY_DEPLOYMENT.md)
- [Frontend Documentation](./frontend/README.md)
- [Backend Documentation](./backend/README.md)
