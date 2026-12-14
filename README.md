# EduCore – Enterprise LMS

EduCore is a full-stack web application built using React, Node.js, Express.js, and MongoDB. It provides secure user authentication, a personalized dashboard, task management with complete CRUD functionality, and Stripe-powered Pro membership upgrades.

The project is developed as part of the ProDesk internship program.

## Live Demo

- **Frontend:** https://educore-frontend-ten.vercel.app/
- **Backend API:** https://educore-backend-72di.onrender.com/
- **GitHub Repository:** https://github.com/Divyanshu3470/EduCore-Enterprise-LMS

## Features

### 1. User Authentication
- User registration and login.
- Secure password hashing using bcryptjs.
- JWT-based authentication.
- Protected API routes.
- Persistent login using browser local storage.

### 2. Dashboard
- Personalized user dashboard.
- User profile information.
- Free and Pro membership status.
- Task management interface.

### 3. Task Management (CRUD)
- Create new tasks.
- View personal tasks.
- Update existing tasks.
- Delete tasks.
- Task status management.
- User-specific task access and authorization.

### 4. Stripe Payment Integration
- Stripe Checkout integration.
- Pro membership upgrade.
- Secure server-side payment verification.
- Payment amount and currency validation.
- User ownership verification.
- Membership activation after successful payment.

### 5. Security
- JWT authentication middleware.
- Password hashing.
- Protected backend endpoints.
- User-specific database queries.
- Environment variables for sensitive configuration.

## Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend |
| Vite | Frontend build tool |
| Tailwind CSS | Styling |
| Node.js | Backend runtime |
| Express.js | Backend framework |
| MongoDB | Database |
| Mongoose | Database modeling |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Stripe | Payment integration |
| Vercel | Frontend deployment |
| Render | Backend deployment |
| Git & GitHub | Version control |

## Project Structure

```text
EduCore-Enterprise-LMS/
│
├── Backend/
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── taskController.js
│   │   └── stripeController.js
│   │
│   ├── middleware/
│   │   └── authMiddleware.js
│   │
│   ├── models/
│   │   ├── User.js
│   │   └── Task.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── taskRoutes.js
│   │   └── stripeRoutes.js
│   │
│   ├── server.js
│   └── package.json
│
├── Frontend/
│   ├── src/
│   │   ├── pages/
│   │   ├── api.js
│   │   └── ...
│   │
│   ├── public/
│   └── package.json
│
└── README.md
```

## Installation and Setup

### Prerequisites

Make sure you have installed:

- Node.js and npm
- MongoDB database
- Git
- Stripe account (for payment testing)

### 1. Clone the Repository

```bash
git clone https://github.com/Divyanshu3470/EduCore-Enterprise-LMS.git

cd EduCore-Enterprise-LMS
```

### 2. Backend Setup

```bash
cd Backend

npm install
```

Create a `.env` file inside the Backend directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173
STRIPE_SECRET_KEY=your_stripe_secret_key
```

Start the backend:

```bash
npm start
```

### 3. Frontend Setup

Open another terminal:

```bash
cd Frontend

npm install
```

Create a `.env` file inside the Frontend directory:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Open the application at:

http://localhost:5173

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get authenticated user |

### Task Management

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/tasks` | Create a task |
| GET | `/api/tasks` | Get user's tasks |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |

### Stripe Payments

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/stripe/create-checkout-session` | Create Stripe Checkout session |
| GET | `/api/stripe/verify-session` | Verify payment and activate membership |

**Note:** Protected endpoints require a valid JWT Bearer token in the Authorization header.

## Payment Testing

EduCore uses Stripe Checkout for Pro membership upgrades.

For testing, use Stripe's test card:

| Field | Test Value |
|---|---|
| Card Number | 4242 4242 4242 4242 |
| Expiry Date | Any future date |
| CVC | Any 3 digits |
| ZIP Code | Any 5 digits |

Payments are processed in Stripe test mode during development. No real payment is collected using test credentials.

## Deployment

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |
| Payment Gateway | Stripe |

Production environment variables must be configured separately in the respective hosting dashboards.

Never commit `.env` files, passwords, database credentials, or Stripe secret keys to GitHub.

## Future Improvements

- Course creation and enrollment management.
- Instructor and student dashboards.
- Course progress tracking.
- Video lessons and learning resources.
- Subscription-based membership plans.
- Email notifications.
- Advanced analytics and reporting.

## Developer

**Divyanshu Singh**

Full Stack Developer

GitHub: https://github.com/Divyanshu3470

---

*EduCore – Building a smarter and more accessible learning experience.*