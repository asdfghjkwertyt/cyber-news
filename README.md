# News Aggregation Platform

A full-stack news aggregation platform that combines technology news from GNews API and cybersecurity news from RSS feeds, with PWA capabilities and real-time updates.

## 🚀 Features

- **Unified News Feed**: Combines tech and cybersecurity news in one stream
- **Real-time Updates**: Auto-refresh every 30 minutes with cron jobs
- **PWA Support**: Installable web app with offline capabilities
- **Advanced Filtering**: Search by keywords, filter by category, date ranges
- **Bookmarking**: Save favorite articles locally
- **Sharing**: Native share API with clipboard fallback
- **Push Notifications**: Get notified of new articles
- **Responsive Design**: Works on desktop and mobile

## 🛠️ Tech Stack

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **JWT** authentication
- **RSS Parser** for feed aggregation
- **Rate limiting** and security middleware

### Frontend
- **React** with Vite build tool
- **Tailwind CSS** for styling
- **IndexedDB** for local storage
- **Service Worker** for PWA features
- **React Router** for navigation

## 📋 Prerequisites

- Node.js 18+
- MongoDB (local or cloud)
- GNews API key (free tier available)

## 🔧 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd news-aggregation-platform
   ```

2. **Install backend dependencies**
   ```bash
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd frontend
   npm install
   cd ..
   ```

4. **Environment Setup**
   ```bash
   # Copy and configure environment variables
   cp .env.example .env

   # Edit .env with your values
   nano .env
   ```

5. **Required Environment Variables**
   ```env
   # Server
   PORT=5000
   NODE_ENV=development

   # Database
   MONGO_URI=mongodb://localhost:27017/news

   # APIs
   GNEWS_API_KEY=your_gnews_api_key_here

   # Security
   JWT_SECRET=your_super_secure_jwt_secret_here
   CORS_ORIGINS=http://localhost:3000

   # Cron
   CRON_SCHEDULE=*/30 * * * *
   NEWS_TTL_DAYS=30
   ```

## 🚀 Running the Application

### Development Mode
```bash
# Terminal 1: Start backend
npm start

# Terminal 2: Start frontend
cd frontend && npm run dev
```

### Production Build
```bash
# Build frontend
cd frontend && npm run build

# Start production server
npm start
```

## 📡 API Endpoints

### Public Endpoints
- `GET /api/health` - Health check
- `GET /api/unified?limit=20&category=tech` - Get unified news feed
- `GET /api/cron-status` - Cron job status

### Admin Endpoints (JWT required)
- `POST /api/admin/login` - Admin authentication
- `GET /api/admin/cron-history` - Cron execution history
- `POST /api/admin/trigger-cron` - Manually trigger cron job

## 🔐 Authentication

Admin access requires JWT token in Authorization header:
```
Authorization: Bearer <jwt-token>
```

## 📱 PWA Features

- **Installable**: Add to home screen on mobile devices
- **Offline Support**: Cached articles available offline
- **Push Notifications**: Get notified of new articles
- **Background Sync**: Updates content in background

## 🗃️ Database Schema

### News Collection
```javascript
{
  title: String,
  description: String,
  url: String (unique),
  image: String,
  publishedAt: Date,
  category: String ('tech' | 'cybersecurity'),
  source: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Admin User Collection
```javascript
{
  username: String (unique),
  password: String (hashed),
  role: String,
  createdAt: Date
}
```

## 🔄 Cron Jobs

- **Schedule**: Every 30 minutes (configurable)
- **Tasks**:
  - Fetch latest tech news from GNews API
  - Parse cybersecurity RSS feeds
  - Upsert articles to database
  - Clean up old articles (TTL)

## 🛡️ Security Features

- JWT authentication with refresh tokens
- Rate limiting on API endpoints
- Input validation and sanitization
- CORS configuration
- Environment variable validation
- Secure password hashing (bcrypt)

## 📊 Monitoring

- Health check endpoint with system metrics
- Cron job execution logs
- Error logging and tracking
- Database connection monitoring

## 🧪 Testing

```bash
# Backend tests (when implemented)
npm test

# Frontend tests (when implemented)
cd frontend && npm test
```

## 🚀 Deployment

### Environment Variables for Production
```env
NODE_ENV=production
MONGO_URI=mongodb+srv://...
GNEWS_API_KEY=...
JWT_SECRET=... # 32+ characters
CORS_ORIGINS=https://yourdomain.com
CRON_SCHEDULE=*/30 * * * *
```

### Docker Deployment (Optional)
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

MIT License - see LICENSE file for details

## 🆘 Troubleshooting

### Common Issues

**MongoDB Connection Failed**
- Check MONGO_URI in .env
- Ensure MongoDB is running
- Verify network connectivity

**GNews API Errors**
- Verify API key is valid
- Check rate limits (free tier: 100 requests/day)
- Ensure internet connectivity

**PWA Not Working**
- Ensure HTTPS in production
- Check service worker registration
- Verify manifest.json is served correctly

**Build Errors**
- Clear node_modules: `rm -rf node_modules && npm install`
- Check Node.js version (18+ required)
- Verify all environment variables are set

## 📞 Support

For issues and questions:
- Check existing GitHub issues
- Create a new issue with detailed information
- Include error logs and environment details