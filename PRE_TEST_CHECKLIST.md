# ✅ PRE-TESTING VERIFICATION CHECKLIST

Before you start testing, verify these items:

## 📦 Backend Dependencies Installed
```powershell
cd backend
npm install
```
- [ ] No errors during installation
- [ ] node_modules folder created
- [ ] package-lock.json generated

## 📦 Frontend Dependencies Installed
```powershell
cd frontend
npm install
```
- [ ] No errors during installation
- [ ] node_modules folder created
- [ ] package-lock.json generated

## 🗄️ MongoDB Status
Choose ONE:

### Option A: Local MongoDB
```powershell
# Check if running
Get-Process mongod
```
- [ ] MongoDB process is running
- [ ] Accessible at mongodb://localhost:27017

### Option B: MongoDB Atlas (Already Configured ✅)
- [x] Connection string in backend/.env
- [ ] Can connect (test when running backend)

## 📝 Environment Configuration
- [x] backend/.env exists
- [x] MONGODB_URI is set
- [x] PORT is set (4000)
- [x] NODE_ENV is set (development)

## 📁 File Structure Verification
Run from project root:
```powershell
tree /F
```
- [ ] All folders present (backend/src, frontend/src)
- [ ] All key files exist (see PROJECT_SUMMARY.md)

## 🚀 Ready to Start Testing

Once all items checked:
1. Open HOW_TO_TEST.md
2. Start with Phase 1 (Backend Tests)
3. Follow each phase sequentially

---

**Quick Test Command:**
```powershell
# Test if backend dependencies installed correctly
cd backend
node -v
npm -v

# Test if frontend dependencies installed correctly
cd ../frontend
node -v
npm -v
```

All commands should return version numbers with no errors.
