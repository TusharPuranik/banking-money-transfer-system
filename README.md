# Banking Money Transfer System

A comprehensive, secure, and user-centric banking application built with the MERN stack (MongoDB, Express.js, React, Node.js). This system allows users to manage their bank accounts, add payees, transfer money securely, and track transaction history with a modern, responsive interface.

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Security Implementation](#security-implementation)
- [Prerequisites](#prerequisites)
- [Installation and Setup](#installation-and-setup)
- [Environment Configuration](#environment-configuration)
- [Running the Application](#running-the-application)
- [Deployment Guide](#deployment-guide)
- [API Documentation](#api-documentation)
- [Database Schema](#database-schema)
- [User Workflow](#user-workflow)
- [Security Best Practices](#security-best-practices)
- [Troubleshooting](#troubleshooting)

## Overview

The Banking Money Transfer System is a full-stack web application that simulates a real-world banking platform. It provides secure authentication, account management, payee whitelisting, and instant money transfers between registered users. The application is designed with security, scalability, and user experience as core principles.

### Key Highlights

- **User Authentication**: Secure JWT-based authentication with bcrypt password hashing
- **Account Management**: Each user has a unique 12-digit account number with initial balance setup
- **Payee Whitelisting**: Users can only transfer money to pre-approved payees
- **Transaction PIN**: Additional security layer requiring a 4-digit PIN for every transfer
- **Real-time Balance Updates**: Immediate reflection of transfers in account balances
- **Transaction History**: Complete audit trail of all incoming and outgoing transactions
- **Profile Management**: Users can update personal information and change passwords
- **Responsive Design**: Fully optimized for desktop, tablet, and mobile devices

## Features

### Authentication and Authorization

1. **User Registration**
   - Email, password, and personal information collection
   - Unique 12-digit account number generation
   - IFSC code, bank name, and branch details
   - 4-digit transaction PIN setup
   - Initial balance configuration
   - Automatic account creation upon registration

2. **User Login**
   - Email and password authentication
   - JWT token generation with 7-day expiration
   - Automatic session management
   - Secure token storage in localStorage

3. **Session Management**
   - Persistent login state across page refreshes
   - Automatic logout on token expiration
   - Protected routes requiring authentication
   - Redirect to login for unauthorized access

### Account Management

1. **Dashboard**
   - Display user profile information (name, email, phone)
   - Show account details (account number, IFSC code, bank name)
   - Real-time balance display with currency formatting
   - Quick access to all features

2. **Profile Management**
   - Edit user name and phone number
   - Email address is read-only for security
   - Change password with current password verification
   - Form validation and error handling

### Payee Management

1. **Add Payees**
   - Nickname for easy identification
   - Account holder name validation
   - 12-digit account number verification
   - IFSC code with automatic uppercase conversion
   - Bank name and optional branch details
   - Duplicate account number prevention

2. **View Payees**
   - Grid/list view of all registered payees
   - Display complete payee information
   - Account number in monospace font for readability

3. **Delete Payees**
   - Remove payees from the whitelist
   - Confirmation dialog before deletion
   - Automatic list refresh after deletion

### Money Transfer

1. **Transfer Initiation**
   - Select payee from dropdown list
   - Display payee information for verification
   - Enter transfer amount with validation
   - 4-digit transaction PIN requirement
   - Current balance display
   - Transfer summary before confirmation

2. **Transfer Validation**
   - Verify payee is in whitelist
   - Check sufficient balance
   - Validate transaction PIN
   - Prevent self-transfer
   - Currency matching verification

3. **Transfer Execution**
   - Atomic transaction using MongoDB sessions
   - Simultaneous debit and credit operations
   - Automatic balance updates
   - Transaction record creation
   - Real-time success/error feedback

### Transaction History

1. **View Transactions**
   - List of all incoming and outgoing transfers
   - Clear indication of debit (sent) vs credit (received)
   - From and To account number display
   - Transaction amount with currency symbol
   - Transaction status (SUCCESS, FAILED, PENDING)
   - Timestamp for each transaction

2. **Filter Transactions**
   - Filter by transaction status
   - Sort by date (newest first by default)
   - Responsive card-based layout

### User Interface

1. **Responsive Design**
   - Mobile-first approach
   - Breakpoints for tablet (768px) and mobile (480px)
   - Touch-friendly buttons and inputs
   - Optimized layouts for small screens
   - Collapsible navigation on mobile

2. **Visual Design**
   - Modern gradient header with purple theme
   - Card-based layout for content sections
   - Hover effects and smooth transitions
   - Clear visual hierarchy
   - Accessible color contrast
   - Icon-based navigation aids

3. **User Experience**
   - Dropdown menu for user actions
   - Inline form validation
   - Loading states for async operations
   - Clear error and success messages
   - Confirmation dialogs for destructive actions

## Technology Stack

### Frontend

- **React 18**: Modern UI library with hooks and functional components
- **Vite**: Fast build tool and development server
- **React Router v6**: Client-side routing with protected routes
- **Axios**: HTTP client for API communication
- **Context API**: Global state management for authentication
- **CSS3**: Custom styling with responsive design
- **JavaScript ES6+**: Modern JavaScript features

### Backend

- **Node.js**: JavaScript runtime for server-side execution
- **Express.js**: Web application framework for REST API
- **MongoDB**: NoSQL database for flexible data storage
- **Mongoose**: ODM for MongoDB with schema validation
- **JWT**: JSON Web Tokens for stateless authentication
- **bcrypt**: Password hashing and comparison
- **CORS**: Cross-Origin Resource Sharing configuration
- **express-rate-limit**: API rate limiting for security

### Development Tools

- **nodemon**: Automatic server restart on file changes
- **dotenv**: Environment variable management
- **ESLint**: Code quality and consistency
- **Git**: Version control

## System Architecture

### Application Flow

1. **Client Request**: User interacts with React frontend
2. **API Call**: Axios sends HTTP request to Express backend
3. **Authentication**: JWT middleware verifies token validity
4. **Controller**: Request handler processes business logic
5. **Service Layer**: Complex operations like transfers
6. **Database**: MongoDB stores and retrieves data
7. **Response**: JSON response sent back to client
8. **UI Update**: React updates component state and UI

### Directory Structure

```
banking-money-transfer-system/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js                 # MongoDB connection
│   │   ├── controllers/
│   │   │   ├── auth.controller.js    # Authentication logic
│   │   │   ├── account.controller.js # Account operations
│   │   │   ├── transaction.controller.js # Transaction handling
│   │   │   └── payee.controller.js   # Payee management
│   │   ├── middlewares/
│   │   │   ├── auth.middleware.js    # JWT verification
│   │   │   ├── error.middleware.js   # Error handling
│   │   │   └── validate.middleware.js # Input validation
│   │   ├── models/
│   │   │   ├── User.js               # User schema
│   │   │   ├── Account.js            # Account schema
│   │   │   ├── Transaction.js        # Transaction schema
│   │   │   └── Payee.js              # Payee schema
│   │   ├── routes/
│   │   │   ├── auth.routes.js        # Authentication routes
│   │   │   ├── account.routes.js     # Account routes
│   │   │   ├── transaction.routes.js # Transaction routes
│   │   │   └── payee.routes.js       # Payee routes
│   │   ├── services/
│   │   │   └── transfer.service.js   # Transfer business logic
│   │   ├── app.js                    # Express app configuration
│   │   └── server.js                 # Server entry point
│   ├── package.json
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── client.js             # Axios instance with interceptors
│   │   ├── components/
│   │   │   └── ProtectedRoute.jsx    # Route protection component
│   │   ├── context/
│   │   │   └── AuthContext.jsx       # Authentication state management
│   │   ├── pages/
│   │   │   ├── Login.jsx             # Login page
│   │   │   ├── Signup.jsx            # Registration page
│   │   │   ├── Dashboard.jsx         # Dashboard page
│   │   │   ├── Payees.jsx            # Payee management page
│   │   │   ├── Transfer.jsx          # Money transfer page
│   │   │   ├── TransactionHistory.jsx # Transaction list page
│   │   │   └── Profile.jsx           # User profile page
│   │   ├── styles/
│   │   │   ├── index.css             # Global styles
│   │   │   └── App.css               # App-level styles
│   │   ├── App.jsx                   # Main application component
│   │   └── main.jsx                  # Application entry point
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
└── README.md
```

## Security Implementation

### Authentication Security

1. **Password Protection**
   - Passwords hashed using bcrypt with salt rounds of 12
   - Original passwords never stored in database
   - Password comparison using bcrypt.compare for timing attack prevention

2. **JWT Token Management**
   - Tokens signed with secret key from environment variables
   - 7-day expiration period
   - Token includes only user ID as payload
   - No sensitive information in token
   - Token stored in localStorage (consider httpOnly cookies for production)

3. **Transaction PIN Security**
   - Separate 4-digit PIN for transaction authorization
   - Hashed using bcrypt independently from password
   - Required for every money transfer
   - Prevents unauthorized transfers even with compromised session

### API Security

1. **Authentication Middleware**
   - All protected routes require valid JWT token
   - Token extracted from Authorization header
   - Token verification before processing requests
   - User object attached to request for downstream use

2. **Input Validation**
   - Schema-based validation for all inputs
   - Type checking and format validation
   - Regex patterns for email, phone, account numbers
   - Minimum/maximum length constraints
   - SQL injection prevention through Mongoose parameterization

3. **CORS Configuration**
   - Configured to accept requests only from frontend origin
   - Credentials enabled for cookie support
   - Preflight request handling

4. **Rate Limiting**
   - Protection against brute force attacks
   - Request throttling per IP address
   - Configurable time windows and max requests

### Data Security

1. **User Isolation**
   - Each user can only access their own data
   - Account-specific queries using authenticated user ID
   - Payees are user-specific with no cross-user visibility
   - Transactions filtered by user's account

2. **Transaction Integrity**
   - MongoDB transactions for atomic operations
   - Rollback on failure to maintain consistency
   - Prevents partial transfers (either both complete or both fail)

3. **Sensitive Data Handling**
   - Password field excluded from default queries
   - Select '+password' required to access hashed password
   - Transaction PIN similarly protected
   - toJSON method removes sensitive fields from responses

### Business Logic Security

1. **Transfer Validation**
   - Verify payee exists in user's whitelist
   - Check sufficient balance before transfer
   - Prevent negative amounts
   - Prevent self-transfers
   - Validate currency matching
   - Verify account status (active/inactive)

2. **Account Number Uniqueness**
   - Unique constraint on account numbers
   - Validation during registration
   - Prevents account number duplication

3. **Email and Phone Uniqueness**
   - Unique constraints on email and phone
   - Validation before user creation and updates
   - Prevents duplicate registrations

## Prerequisites

Before setting up the application, ensure you have the following installed:

- **Node.js**: Version 16.x or higher
- **npm**: Version 8.x or higher (comes with Node.js)
- **MongoDB Atlas Account**: Free tier is sufficient
- **Git**: For version control (optional)
- **Code Editor**: VS Code recommended

## Installation and Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd banking-money-transfer-system
```

### 2. Backend Setup

Navigate to the backend directory and install dependencies:

```bash
cd backend
npm install
```

Install the following packages (if not in package.json):

```bash
npm install express mongoose bcrypt jsonwebtoken cors dotenv express-rate-limit
npm install --save-dev nodemon
```

### 3. Frontend Setup

Navigate to the frontend directory and install dependencies:

```bash
cd ../frontend
npm install
```

Install the following packages (if not in package.json):

```bash
npm install react react-dom react-router-dom axios
npm install --save-dev vite @vitejs/plugin-react
```

## Environment Configuration

### Backend Environment Variables

Create a `.env` file in the `backend` directory:

```env
# Server Configuration
PORT=4000
NODE_ENV=development

# MongoDB Configuration
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<database>?retryWrites=true&w=majority

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here_change_in_production
JWT_EXPIRES_IN=7d

# CORS Configuration
FRONTEND_URL=http://localhost:3000
```

**Important**: Replace the MongoDB URI with your actual connection string from MongoDB Atlas.

### Frontend Configuration

The frontend is configured to proxy API requests to `http://localhost:4000`. If your backend runs on a different port, update `vite.config.js`:

```javascript
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
    },
  },
});
```

## Running the Application

### Start Backend Server

From the `backend` directory:

```bash
npm run dev
```

The server will start on `http://localhost:4000`

### Start Frontend Development Server

From the `frontend` directory:

```bash
npm run dev
```

The application will open on `http://localhost:3000`

### Access the Application

Open your browser and navigate to:
```
http://localhost:3000
```

## Deployment Guide

For detailed instructions on deploying this application to production:

**Backend (Render)** + **Frontend (Vercel)**

Please refer to the comprehensive [DEPLOYMENT.md](DEPLOYMENT.md) guide which includes:

- Step-by-step deployment instructions
- Environment variable configuration for production
- Troubleshooting common deployment issues
- Performance optimization tips
- Custom domain setup
- Monitoring and maintenance guidelines

Quick deployment checklist:
1. Push code to GitHub
2. Deploy backend to Render with environment variables
3. Deploy frontend to Vercel with API URL
4. Update CORS configuration with frontend URL
5. Configure MongoDB Atlas network access
6. Test complete user flow

## API Documentation

### Authentication Endpoints

#### POST /api/auth/signup
Register a new user and create associated account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securepassword123",
  "name": "John Doe",
  "phone": "9876543210",
  "address": {
    "street": "123 Main St",
    "city": "Mumbai",
    "state": "Maharashtra",
    "pincode": "400001"
  },
  "accountNumber": "123456789012",
  "ifscCode": "HDFC0000123",
  "bankName": "HDFC Bank",
  "branch": "Mumbai Main",
  "transactionPin": "1234",
  "initialBalance": 10000
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": { "id": "...", "name": "...", "email": "..." },
    "account": { "accountNumber": "...", "balance": 10000 },
    "token": "jwt_token_here"
  }
}
```

#### POST /api/auth/login
Authenticate user and receive JWT token.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securepassword123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { "id": "...", "name": "...", "email": "..." },
    "account": { "accountNumber": "...", "balance": 10000 },
    "token": "jwt_token_here"
  }
}
```

#### GET /api/auth/me
Get current authenticated user information.

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": { "id": "...", "name": "...", "email": "..." },
    "account": { "accountNumber": "...", "balance": 10000 }
  }
}
```

#### PUT /api/auth/profile
Update user profile information.

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Request Body:**
```json
{
  "name": "John Updated",
  "phone": "9876543211"
}
```

#### PUT /api/auth/password
Change user password.

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Request Body:**
```json
{
  "currentPassword": "oldpassword123",
  "newPassword": "newpassword123"
}
```

### Payee Endpoints

#### POST /api/payees
Add a new payee to the whitelist.

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Request Body:**
```json
{
  "nickname": "John's Account",
  "accountHolderName": "John Smith",
  "accountNumber": "987654321012",
  "ifscCode": "ICIC0001234",
  "bankName": "ICICI Bank",
  "branch": "Delhi Branch"
}
```

#### GET /api/payees
Get all payees for the authenticated user.

**Headers:**
```
Authorization: Bearer <jwt_token>
```

#### DELETE /api/payees/:id
Delete a specific payee.

**Headers:**
```
Authorization: Bearer <jwt_token>
```

### Transaction Endpoints

#### POST /api/transactions/transfer
Execute a money transfer.

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Request Body:**
```json
{
  "toAccountNumber": "987654321012",
  "amount": 5000,
  "transactionPin": "1234",
  "currency": "INR"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "transaction": {
      "id": "...",
      "fromAccount": "...",
      "toAccount": "...",
      "amount": 5000,
      "status": "SUCCESS"
    },
    "newBalance": 5000
  }
}
```

#### GET /api/transactions
Get transaction history for authenticated user.

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Query Parameters:**
- `status`: Filter by status (SUCCESS, FAILED, PENDING)
- `page`: Page number for pagination (default: 1)
- `limit`: Results per page (default: 20)
- `sortBy`: Sort field (default: createdAt)
- `order`: Sort order (asc/desc, default: desc)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "...",
      "fromAccount": { "accountNumber": "...", "balance": 10000 },
      "toAccount": { "accountNumber": "...", "balance": 15000 },
      "amount": 5000,
      "status": "SUCCESS",
      "createdAt": "2025-12-24T10:30:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 50,
    "totalPages": 3
  }
}
```

## Database Schema

### User Model

```javascript
{
  email: String (unique, required, validated),
  password: String (required, hashed, min 6 chars),
  name: String (required, 2-100 chars),
  phone: String (unique, required, 10 digits),
  address: {
    street: String (required),
    city: String (required),
    state: String (required),
    pincode: String (required, 6 digits)
  },
  accountNumber: String (unique, required, 12 digits),
  ifscCode: String (required, 11 chars),
  bankName: String (required),
  branch: String (optional),
  transactionPin: String (required, hashed, 4 digits),
  isActive: Boolean (default: true),
  createdAt: Date,
  updatedAt: Date
}
```

### Account Model

```javascript
{
  user: ObjectId (ref: User, unique, required),
  accountNumber: String (unique, required, 12 digits),
  balance: Number (default: 0, min: 0),
  currency: String (default: INR, 3 chars),
  status: String (enum: ACTIVE/INACTIVE, default: ACTIVE),
  createdAt: Date,
  updatedAt: Date
}
```

### Payee Model

```javascript
{
  user: ObjectId (ref: User, required),
  nickname: String (required, 2-50 chars),
  accountHolderName: String (required, 2-100 chars),
  accountNumber: String (required, 12 digits),
  ifscCode: String (required, 11 chars),
  bankName: String (required),
  branch: String (optional),
  createdAt: Date,
  updatedAt: Date
}
```

### Transaction Model

```javascript
{
  fromAccount: ObjectId (ref: Account, required),
  toAccount: ObjectId (ref: Account, required),
  amount: Number (required, min: 1),
  currency: String (required, default: INR, 3 chars),
  type: String (enum: TRANSFER, required),
  status: String (enum: PENDING/SUCCESS/FAILED, required),
  metadata: Object (optional),
  createdAt: Date
}
```

## User Workflow

### First-Time User Registration

1. Navigate to signup page
2. Fill in all required information:
   - Email and password
   - Personal details (name, phone)
   - Address information
   - Account details (account number, IFSC, bank name)
   - Set 4-digit transaction PIN
   - Optionally set initial balance
3. Submit the form
4. System creates user account and bank account
5. User receives JWT token and is redirected to dashboard

### Logging In

1. Navigate to login page
2. Enter email and password
3. Submit credentials
4. System validates credentials
5. JWT token stored in localStorage
6. User redirected to dashboard

### Adding a Payee

1. Navigate to Payees page from dashboard
2. Click "Add Payee" button
3. Fill in payee information:
   - Nickname for identification
   - Account holder name
   - 12-digit account number
   - IFSC code
   - Bank name and branch
4. Submit the form
5. Payee added to user's whitelist
6. Payee appears in the list

### Transferring Money

1. Navigate to Transfer page
2. Select payee from dropdown
3. System displays payee information for verification
4. Enter transfer amount
5. Enter 4-digit transaction PIN
6. Review transfer summary
7. Click "Transfer" button
8. System validates:
   - Payee in whitelist
   - Sufficient balance
   - Correct transaction PIN
9. Transfer executes atomically:
   - Debit from sender account
   - Credit to receiver account
   - Transaction record created
10. Success message displayed
11. Balance updated in dashboard

### Viewing Transaction History

1. Navigate to History page
2. System displays all transactions
3. Each transaction shows:
   - Direction (sent/received)
   - From and To account numbers
   - Amount with currency
   - Status (success/failed/pending)
   - Date and time
4. Filter by status if needed
5. Transactions sorted by date (newest first)

### Managing Profile

1. Click on user icon in header
2. Select "Edit Profile" from dropdown
3. Update name or phone number
4. Click "Save Changes"
5. To change password:
   - Click "Change Password"
   - Enter current password
   - Enter new password twice
   - Submit to update

## Security Best Practices

### For Development

1. **Environment Variables**
   - Never commit `.env` files to version control
   - Use strong, random JWT secrets
   - Change default secrets before deployment

2. **Database Security**
   - Use MongoDB Atlas with IP whitelisting
   - Enable authentication on MongoDB
   - Use connection string with credentials
   - Regularly backup database

3. **Code Security**
   - Keep dependencies updated
   - Use `npm audit` to check vulnerabilities
   - Implement input sanitization
   - Validate all user inputs

### For Production Deployment

1. **HTTPS Only**
   - Use SSL/TLS certificates
   - Redirect HTTP to HTTPS
   - Enable HSTS headers

2. **Token Storage**
   - Consider httpOnly cookies instead of localStorage
   - Implement token refresh mechanism
   - Set secure and sameSite cookie flags

3. **Rate Limiting**
   - Implement stricter rate limits
   - Add CAPTCHA for login attempts
   - Monitor for suspicious activity

4. **Environment**
   - Set NODE_ENV to production
   - Use process managers (PM2, Docker)
   - Enable proper logging
   - Set up monitoring and alerts

5. **Database**
   - Enable MongoDB encryption at rest
   - Use replica sets for availability
   - Implement regular backups
   - Set up monitoring

## Troubleshooting

### Common Issues

**Issue**: Cannot connect to MongoDB
- **Solution**: Check MongoDB URI in `.env` file
- Verify IP address is whitelisted in MongoDB Atlas
- Ensure database user has proper permissions

**Issue**: JWT token invalid or expired
- **Solution**: Clear localStorage and login again
- Check JWT_SECRET matches between requests
- Verify token expiration time

**Issue**: CORS errors in browser
- **Solution**: Verify FRONTEND_URL in backend `.env`
- Check CORS middleware configuration
- Ensure credentials are enabled

**Issue**: Transaction fails with insufficient balance
- **Solution**: Check account balance in dashboard
- Verify amount is within available balance
- Check for pending transactions

**Issue**: Cannot add payee with duplicate account number
- **Solution**: Each payee must have unique account number per user
- Check if payee already exists in list
- Use different account number

**Issue**: Transfer fails with invalid PIN
- **Solution**: Verify transaction PIN is correct
- Reset PIN if forgotten (implement reset feature)
- Ensure PIN is exactly 4 digits

**Issue**: Frontend not connecting to backend
- **Solution**: Verify both servers are running
- Check port numbers match in configuration
- Verify proxy settings in vite.config.js

### Debugging Tips

1. **Check Console Logs**
   - Browser console for frontend errors
   - Terminal console for backend errors
   - Network tab for API request/response

2. **Verify Environment Variables**
   - Ensure all required variables are set
   - Check for typos in variable names
   - Restart servers after changing `.env`

3. **Database Inspection**
   - Use MongoDB Compass or Atlas UI
   - Verify documents are being created
   - Check indexes and constraints

4. **API Testing**
   - Use Postman or Thunder Client
   - Test endpoints independently
   - Verify request/response formats

## Contributing

Contributions are welcome! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch
3. Commit your changes with clear messages
4. Write or update tests as needed
5. Submit a pull request

## License

This project is created as part of an internship assignment and is available for educational purposes.

## Contact

For questions or support, please contact the development team.

---

**Note**: This is a demonstration project for learning purposes. Before deploying to production, implement additional security measures, comprehensive testing, and follow industry best practices for financial applications.
