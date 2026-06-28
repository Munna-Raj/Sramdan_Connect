# Sramdan Connect

A production-ready MERN Stack community volunteer and donation platform inspired by Nepal's Sramdan initiatives. Connects Volunteers, Organizers, Donors, and Administrators to coordinate local community service campaigns efficiently and transparently.

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | React, Vite, Tailwind CSS, React Router, Axios, React Hook Form, React Toastify, Recharts, React Leaflet, jsPDF |
| Backend | Node.js, Express.js, MongoDB, Mongoose |
| Auth | JWT, bcrypt |
| Security | Helmet, CORS, Rate Limiting, XSS Protection, Mongo Sanitize |
| File Upload | Cloudinary (optional) |
| Deployment | Vercel (Frontend), Render (Backend) |

## Features

- **Authentication**: Register, Login, Logout, Forgot/Reset Password, Change Password, Profile Update
- **Role-Based Access**: Admin, Organizer, Volunteer, Donor dashboards
- **Campaigns**: CRUD, search/filter/sort, geolocation maps, approval workflow
- **Participation**: Join/leave campaigns, attendance tracking, duplicate prevention
- **Donations**: Monetary & material donations, PDF receipts, payment gateway architecture
- **Notifications**: Database-based with read/unread tracking
- **Certificates**: Auto-generated on campaign completion, PDF download, verification
- **Badges**: First Volunteer, Active Volunteer, Top Contributor, Community Hero
- **Analytics**: Admin & organizer charts with Recharts
- **UI**: Responsive, dark/light mode, modern NGO design

## Project Structure

```
Project/
├── backend/
│   ├── server.js
│   ├── src/
│   │   ├── config/         # DB, Cloudinary
│   │   ├── controllers/    # Route handlers
│   │   ├── middleware/     # Auth, validation, upload
│   │   ├── models/         # MongoDB schemas
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   ├── utils/          # Helpers
│   │   └── seeds/          # Seed data
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/     # Reusable UI
│   │   ├── context/        # Auth & Theme
│   │   ├── pages/          # Route pages
│   │   ├── services/       # API client
│   │   └── utils/          # Helpers & PDF
│   └── .env.example
└── README.md
```

## Prerequisites

- Node.js 18+
- MongoDB Atlas account
- (Optional) Cloudinary account for image uploads
- (Optional) SMTP credentials for email

## Setup Instructions

### 1. Clone & Install

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Environment Variables

**Backend** (`backend/.env`):

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@sramdan.s8qnfvh.mongodb.net/sramdan_connect?retryWrites=true&w=majority&appName=Sramdan
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

**Frontend** (`frontend/.env`):

```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Seed Database

```bash
cd backend
npm run seed
```

### 4. Run Development Servers

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api

## Demo Accounts (After Seeding)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@sramdanconnect.com | Admin@123 |
| Organizer | organizer@sramdanconnect.com | Organizer@123 |
| Volunteer | volunteer@sramdanconnect.com | Volunteer@123 |
| Donor | donor@sramdanconnect.com | Donor@123 |

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register
- `POST /api/auth/login` - Login
- `POST /api/auth/forgot-password` - Forgot password
- `POST /api/auth/reset-password` - Reset password
- `PUT /api/auth/change-password` - Change password
- `PUT /api/auth/profile` - Update profile

### Users
- `GET /api/users` - List users (Admin)
- `GET /api/users/:id` - Get user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user (Admin)

### Campaigns
- `POST /api/campaigns` - Create campaign
- `GET /api/campaigns` - List campaigns (search/filter/sort)
- `GET /api/campaigns/:id` - Get campaign
- `PUT /api/campaigns/:id` - Update campaign
- `DELETE /api/campaigns/:id` - Delete campaign

### Participation
- `POST /api/participation/join` - Join campaign
- `POST /api/participation/leave` - Leave campaign

### Donations
- `POST /api/donations` - Create donation
- `GET /api/donations` - List donations

### Notifications
- `GET /api/notifications` - Get notifications

### Certificates
- `GET /api/certificates` - Get certificates
- `GET /api/certificates/verify/:number` - Verify certificate

## Deployment

### Backend (Render)

1. Create a Web Service on Render
2. Connect your repository
3. Set root directory to `backend`
4. Build command: `npm install`
5. Start command: `npm start`
6. Add environment variables from `.env.example`

### Frontend (Vercel)

1. Import project on Vercel
2. Set root directory to `frontend`
3. Build command: `npm run build`
4. Output directory: `dist`
5. Set `VITE_API_URL` to your Render backend URL

## Security Features

- JWT authentication with bcrypt password hashing
- Helmet security headers
- Rate limiting on API and auth routes
- CORS configuration
- Input validation with express-validator
- MongoDB injection protection
- XSS sanitization
- Secure error handling (no stack traces in production)

## License

MIT
