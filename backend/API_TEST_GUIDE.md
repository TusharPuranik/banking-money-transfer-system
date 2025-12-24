# Authentication API Testing Guide

## Base URL
```
http://localhost:4000/api
```

## 1. Signup (Register New User)

**Endpoint:** `POST /auth/signup`

**Request Body:**
```json
{
  "email": "john.doe@example.com",
  "password": "password123",
  "name": "John Doe",
  "phone": "9876543210",
  "address": {
    "street": "123 Main Street",
    "city": "Mumbai",
    "state": "Maharashtra",
    "pincode": "400001"
  },
  "accountNumber": "123456789012",
  "ifscCode": "SBIN0001234",
  "bankName": "State Bank of India",
  "branch": "Mumbai Main Branch",
  "transactionPin": "1234",
  "initialBalance": 10000
}
```

**Response (Success):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "_id": "...",
      "email": "john.doe@example.com",
      "name": "John Doe",
      ...
    },
    "account": {
      "accountNumber": "123456789012",
      "balance": 10000
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

## 2. Login

**Endpoint:** `POST /auth/login`

**Request Body:**
```json
{
  "email": "john.doe@example.com",
  "password": "password123"
}
```

**Response (Success):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "_id": "...",
      "email": "john.doe@example.com",
      "name": "John Doe",
      ...
    },
    "account": {
      "accountNumber": "123456789012",
      "balance": 10000
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

## 3. Get Current User (Protected)

**Endpoint:** `GET /auth/me`

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN_HERE
```

**Response (Success):**
```json
{
  "success": true,
  "data": {
    "user": {
      "_id": "...",
      "email": "john.doe@example.com",
      "name": "John Doe",
      ...
    },
    "account": {
      "accountNumber": "123456789012",
      "balance": 10000
    }
  }
}
```

## 4. Add Payee (Protected)

**Endpoint:** `POST /payees`

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN_HERE
```

**Request Body:**
```json
{
  "nickname": "Jane's Account",
  "accountHolderName": "Jane Smith",
  "accountNumber": "987654321098",
  "ifscCode": "HDFC0001234",
  "bankName": "HDFC Bank"
}
```

**Response (Success):**
```json
{
  "success": true,
  "message": "Payee added successfully",
  "data": {
    "_id": "...",
    "user": "...",
    "nickname": "Jane's Account",
    "accountHolderName": "Jane Smith",
    "accountNumber": "987654321098",
    "ifscCode": "HDFC0001234",
    "bankName": "HDFC Bank",
    "createdAt": "..."
  }
}
```

## 5. Get My Payees (Protected)

**Endpoint:** `GET /payees`

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN_HERE
```

**Response (Success):**
```json
{
  "success": true,
  "data": [
    {
      "_id": "...",
      "nickname": "Jane's Account",
      "accountHolderName": "Jane Smith",
      "accountNumber": "987654321098",
      ...
    }
  ]
}
```

## 6. Transfer Money to Payee (Protected)

**Endpoint:** `POST /transactions/transfer`

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN_HERE
```

**Request Body:**
```json
{
  "toAccountNumber": "987654321098",
  "amount": 500,
  "transactionPin": "1234",
  "currency": "INR"
}
```

**Response (Success):**
```json
{
  "success": true,
  "data": {
    "transaction": {
      "_id": "...",
      "fromAccount": "...",
      "toAccount": "...",
      "amount": 500,
      "status": "SUCCESS",
      ...
    },
    "sender": { ... },
    "receiver": { ... }
  }
}
```

## 7. Get Transaction History (Protected)

**Endpoint:** `GET /transactions?page=1&limit=20`

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN_HERE
```

**Response (Success):**
```json
{
  "success": true,
  "data": [
    {
      "_id": "...",
      "fromAccount": {
        "accountNumber": "123456789012",
        "user": { "name": "John Doe" }
      },
      "toAccount": {
        "accountNumber": "987654321098",
        "user": { "name": "Jane Smith" }
      },
      "amount": 500,
      "status": "SUCCESS",
      "createdAt": "..."
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 1,
    "totalPages": 1
  }
}
```

## 8. Delete Payee (Protected)

**Endpoint:** `DELETE /payees/:payeeId`

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN_HERE
```

**Response (Success):**
```json
{
  "success": true,
  "message": "Payee deleted successfully"
}
```

## Testing with curl (PowerShell)

### 1. Signup
```powershell
$body = @{
    email = "john.doe@example.com"
    password = "password123"
    name = "John Doe"
    phone = "9876543210"
    address = @{
        street = "123 Main Street"
        city = "Mumbai"
        state = "Maharashtra"
        pincode = "400001"
    }
    accountNumber = "123456789012"
    ifscCode = "SBIN0001234"
    bankName = "State Bank of India"
    branch = "Mumbai Main Branch"
    transactionPin = "1234"
    initialBalance = 10000
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:4000/api/auth/signup" -Method POST -Body $body -ContentType "application/json"
```

### 2. Login
```powershell
$body = @{
    email = "john.doe@example.com"
    password = "password123"
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "http://localhost:4000/api/auth/login" -Method POST -Body $body -ContentType "application/json"
$token = $response.data.token
```

### 3. Get Current User
```powershell
$headers = @{
    Authorization = "Bearer $token"
}

Invoke-RestMethod -Uri "http://localhost:4000/api/auth/me" -Method GET -Headers $headers
```

## Error Responses

### 400 Bad Request (Validation Error)
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    "Valid email is required",
    "Password must be at least 8 characters"
  ]
}
```

### 401 Unauthorized (Invalid Credentials)
```json
{
  "success": false,
  "message": "Invalid email or password"
}
```

### 401 Unauthorized (No Token)
```json
{
  "success": false,
  "message": "Access denied. No token provided."
}
```

### 401 Unauthorized (Invalid Token)
```json
{
  "success": false,
  "message": "Invalid token"
}
```

### 400 Bad Request (Payee Not in List)
```json
{
  "success": false,
  "message": "This account is not in your payee list. Please add payee first."
}
```

### 400 Bad Request (Invalid PIN)
```json
{
  "success": false,
  "message": "Invalid transaction PIN"
}
```

## Notes

1. **All protected routes require JWT token** in Authorization header
2. **Transaction PIN** is required for money transfers (4 digits)
3. **Payee verification** - Can only transfer to accounts in your payee list
4. **User isolation** - Each user only sees their own data
5. **Account number** must be 12 digits
6. **IFSC code** format: 4 letters + 0 + 6 alphanumeric characters
7. **Phone** must be 10 digits
8. **Pincode** must be 6 digits
