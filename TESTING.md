# Testing Guide

## Running Backend Tests

### Prerequisites
- MongoDB must be running
- Dependencies installed (`npm install`)

### Commands

```bash
# Navigate to backend
cd backend

# Run all tests
npm test

# Run tests in watch mode (auto-rerun on changes)
npm run test:watch

# Generate coverage report
npm run test:coverage
```

### Test Structure

**Unit Tests** (`src/tests/unit/`)
- Test business logic in isolation
- Mock external dependencies
- Focus: `transfer.service.js`

**Integration Tests** (`src/tests/integration/`)
- Test full API endpoints
- Real database operations
- HTTP request/response cycle

### Expected Output

```
PASS  src/tests/unit/transfer.service.test.js
PASS  src/tests/integration/api.test.js

Test Suites: 2 passed, 2 total
Tests:       33 passed, 33 total
Time:        5.432s
```

### Writing New Tests

1. Create test file: `*.test.js`
2. Import dependencies:
```javascript
import { describe, test, expect, beforeAll, afterAll, beforeEach } from '@jest/globals';
```

3. Follow pattern:
```javascript
describe('Feature Name', () => {
  beforeEach(async () => {
    // Setup
  });

  test('should do something', async () => {
    // Arrange
    // Act
    // Assert
  });
});
```

### Debugging Tests

```bash
# Run specific test file
npm test transfer.service.test.js

# Verbose output
npm test -- --verbose

# Run only one test
# Add .only: test.only('test name', ...)
```

## Manual API Testing

### Using cURL

```bash
# Health check
curl http://localhost:4000/health

# Create account
curl -X POST http://localhost:4000/api/accounts \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","initialBalance":1000,"currency":"INR"}'

# Get all accounts
curl http://localhost:4000/api/accounts

# Transfer money
curl -X POST http://localhost:4000/api/transactions/transfer \
  -H "Content-Type: application/json" \
  -d '{"fromAccountId":"SENDER_ID","toAccountId":"RECEIVER_ID","amount":500,"currency":"INR"}'

# Get transactions
curl http://localhost:4000/api/transactions
```

### Using Postman

1. Import collection (or create manually)
2. Set base URL: `http://localhost:4000/api`
3. Test each endpoint
4. Save common requests

### Using Thunder Client (VS Code)

1. Install Thunder Client extension
2. Create new request
3. Test endpoints
4. Save to collection

## Frontend Testing

### Manual Testing Checklist

**Dashboard Page:**
- [ ] View all accounts
- [ ] Create new account with valid data
- [ ] Try creating account with invalid data
- [ ] Verify error messages

**Transfer Page:**
- [ ] Select sender and receiver
- [ ] Transfer with valid amount
- [ ] Try transfer with insufficient balance
- [ ] Try transfer to same account
- [ ] Verify success/error messages
- [ ] Check balance updates

**Transaction History:**
- [ ] View all transactions
- [ ] Filter by account
- [ ] Filter by status
- [ ] Test pagination (if 20+ transactions)

## Database Testing

### MongoDB Shell Commands

```bash
# Connect to MongoDB
mongosh

# Switch to database
use banking-system

# View accounts
db.accounts.find().pretty()

# View transactions
db.transactions.find().pretty()

# Count documents
db.accounts.countDocuments()
db.transactions.countDocuments()

# Clear test data
db.accounts.deleteMany({})
db.transactions.deleteMany({})
```

## Performance Testing

### Load Testing (Basic)

```bash
# Install Apache Bench
# Ubuntu: sudo apt-get install apache2-utils
# Mac: brew install ab

# Test health endpoint
ab -n 1000 -c 10 http://localhost:4000/health

# Test account listing
ab -n 100 -c 5 http://localhost:4000/api/accounts
```

### Results to Look For
- Response time < 100ms for simple queries
- No connection errors
- Consistent performance under load

## Common Issues

### Tests Failing

**Issue**: "Connection refused"
**Solution**: Ensure MongoDB is running

**Issue**: "Timeout"
**Solution**: Increase Jest timeout in test file:
```javascript
jest.setTimeout(10000);
```

**Issue**: "Duplicate key error"
**Solution**: Clean database before tests in `beforeEach`

### API Not Responding

**Issue**: Port already in use
**Solution**: Change PORT in `.env` or kill process:
```bash
# Windows
netstat -ano | findstr :4000
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:4000 | xargs kill
```
