# QUICK START GUIDE - Digital Behavior Mirror

## ⚡ 5-Minute Setup

### Step 1: Install Dependencies (2 min)

**Windows:**
```bash
setup.bat
```

**macOS/Linux:**
```bash
chmod +x setup.sh
./setup.sh
```

### Step 2: Start Backend (1 min)

Open Terminal 1:
```bash
cd backend
source venv/bin/activate          # macOS/Linux
# OR: venv\Scripts\activate.bat   # Windows

uvicorn main:app --reload
```

✅ Backend running at: `http://localhost:8000`

### Step 3: Start Frontend (1 min)

Open Terminal 2:
```bash
cd frontend
npm run dev
```

✅ Frontend running at: `http://localhost:3000`

### Step 4: Load Extension (1 min)

1. Go to `chrome://extensions`
2. Enable "Developer mode" (toggle top-right)
3. Click "Load unpacked"
4. Select the `extension` folder
5. Done! See extension icon in toolbar

---

## 🎯 Test It (2 minutes)

### Option A: Web App (Manual Entry)

1. Open `http://localhost:3000`
2. Click "Start Session"
3. Enter these URLs:
   - `https://github.com/` → Work
   - `https://youtube.com/` → Entertainment
   - `https://slack.com/` → Work
4. Click "End Session & View Results"
5. ✅ See dashboard with charts and insights

### Option B: Chrome Extension (Passive Tracking)

1. Click extension icon
2. Click "Start Tracking"
3. Open some tabs and switch between them
4. Click "Stop Tracking"
5. Click "View Dashboard"
6. ✅ See auto-tracked activities and insights

### Option C: Sample Data (Fastest)

```bash
cd backend
python sample_data.py
# Creates 3 realistic test sessions
# View at: http://localhost:3000/sessions
```

---

## 📊 What You Can Do

### See These Features:
- ✅ **Dashboard**: Charts showing time per category
- ✅ **Statistics**: Focus time, tab switches, productivity score
- ✅ **Insights**: AI-powered recommendations
- ✅ **History**: View all your tracking sessions
- ✅ **Extension**: Passive tracking with Chrome

---

## 📱 Try These Scenarios

### Test 1: Focused Work
1. Track only Work-related sites (GitHub, Slack, Notion)
2. High productivity score (80%+)
3. Few tab switches (< 5)

### Test 2: Distracted Session  
1. Mix Work, Social, Entertainment sites
2. Lower productivity score (40-60%)
3. High tab switches (15+)

### Test 3: Learning Mode
1. Track Learning sites (Udemy, Khan Academy, MDN)
2. Insights suggest study patterns
3. See learning time percentage

---

## 🚀 Next Steps

### Deploy (Optional)
See [DEPLOYMENT.md](DEPLOYMENT.md) for:
- **Vercel + Railway** (easiest, $5/month)
- **Docker Compose** (flexible)
- **Heroku** (simple)
- **AWS** (scalable)

### Test More
See [TESTING.md](TESTING.md) for:
- API testing with curl
- Load testing
- Mobile responsiveness
- Data validation

### Customize
- Edit colors in `frontend/tailwind.config.js`
- Add new insight types in `backend/insights.py`
- Modify categories in `backend/insights.py`
- Change API URL in `extension/background.js`

---

## 🐛 Troubleshooting

### Backend won't start
```bash
# Port 8000 in use? Check:
lsof -i :8000              # macOS/Linux
netstat -ano | findstr 8000  # Windows
# Kill the process and retry
```

### Frontend won't start
```bash
# Clear cache and reinstall:
cd frontend
rm -rf node_modules package-lock.json
npm install
npm run dev
```

### Extension not connecting
1. Check API URL in `extension/background.js`
2. Make sure backend is running
3. Reload extension (chrome://extensions)

### Database errors
```bash
# Reset database:
cd backend
rm behavior_mirror.db
python -c "from database import init_db; init_db()"
```

---

## 📚 Documentation

| Document | Purpose |
|----------|---------|
| [README.md](README.md) | Full setup, features, API docs |
| [DEPLOYMENT.md](DEPLOYMENT.md) | 4 deployment options |
| [TESTING.md](TESTING.md) | Test scenarios & validation |
| [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) | Complete overview |

---

## 💡 Pro Tips

1. **Use Sessions page** → View all tracked sessions
2. **Check API docs** → Go to http://localhost:8000/docs
3. **Generate samples** → `python backend/sample_data.py`
4. **Dark mode ready** → Already implemented in styles
5. **Mobile friendly** → Test on phone at http://your-ip:3000

---

## 🎓 Learn More

### Key Files to Review
- **Backend**: `backend/main.py` (API endpoints)
- **AI Engine**: `backend/insights.py` (categorization & insights)
- **Frontend**: `frontend/pages/index.tsx` (main interface)
- **Extension**: `extension/background.js` (tracking logic)

### Code Examples

**Start a session (Python):**
```python
from backend.client import BehaviorMirrorClient
client = BehaviorMirrorClient()
session_id = client.start_session()
```

**Log activity (curl):**
```bash
curl -X POST http://localhost:8000/tab_activity \
  -H "Content-Type: application/json" \
  -d '{"session_id":"xyz","url":"https://github.com/","category":"Work","start_time":"2026-01-09T10:00:00Z","end_time":"2026-01-09T10:10:00Z"}'
```

**Get summary (JavaScript):**
```javascript
const response = await fetch('http://localhost:8000/session/xyz/summary');
const summary = await response.json();
console.log(summary.focus_stats);
```

---

## ✅ Final Checklist

- [ ] Backend running on 8000
- [ ] Frontend running on 3000
- [ ] Extension loaded in Chrome
- [ ] Created first session
- [ ] Viewed dashboard
- [ ] Saw AI insights
- [ ] Read README.md

**All set! You have a fully functional Digital Behavior Mirror app.** 🎉

---

## 🆘 Still Need Help?

1. **Setup issues**: Check [README.md](README.md#installation)
2. **API questions**: Visit http://localhost:8000/docs
3. **Test failures**: See [TESTING.md](TESTING.md)
4. **Deployment**: See [DEPLOYMENT.md](DEPLOYMENT.md)

---

**Enjoy tracking your digital behavior! 👀**

---

_For the complete guide, see README.md_  
_For deployment instructions, see DEPLOYMENT.md_  
_For testing, see TESTING.md_
