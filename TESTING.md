# Testing Guide - Digital Behavior Mirror

## Prerequisites

- Backend running at `http://localhost:8000`
- Frontend running at `http://localhost:3000`
- Chrome extension loaded (optional for web testing)

---

## Manual API Testing

### Using curl (Command Line)

#### 1. Check API Health
```bash
curl http://localhost:8000/health
```

Expected response:
```json
{
  "status": "healthy",
  "timestamp": "2026-01-09T15:30:00Z"
}
```

#### 2. Start a Session
```bash
curl -X POST http://localhost:8000/session/start
```

Expected response:
```json
{
  "session_id": "550e8400-e29b-41d4-a716-446655440000",
  "start_time": "2026-01-09T15:30:00Z",
  "message": "Session started successfully"
}
```

#### 3. Log Tab Activity
```bash
curl -X POST http://localhost:8000/tab_activity \
  -H "Content-Type: application/json" \
  -d '{
    "session_id": "550e8400-e29b-41d4-a716-446655440000",
    "url": "https://github.com/",
    "category": "Work",
    "start_time": "2026-01-09T15:30:00Z",
    "end_time": "2026-01-09T15:40:00Z"
  }'
```

Expected response:
```json
{
  "id": 1,
  "session_id": "550e8400-e29b-41d4-a716-446655440000",
  "url": "https://github.com/",
  "category": "Work",
  "duration_seconds": 600,
  "message": "Activity logged successfully"
}
```

#### 4. End Session
```bash
curl -X POST http://localhost:8000/session/550e8400-e29b-41d4-a716-446655440000/end
```

Expected response:
```json
{
  "session_id": "550e8400-e29b-41d4-a716-446655440000",
  "end_time": "2026-01-09T16:30:00Z",
  "duration_minutes": 60,
  "message": "Session ended successfully"
}
```

#### 5. Get Session Summary
```bash
curl http://localhost:8000/session/550e8400-e29b-41d4-a716-446655440000/summary
```

Expected response:
```json
{
  "session_id": "550e8400-e29b-41d4-a716-446655440000",
  "start_time": "2026-01-09T15:30:00Z",
  "end_time": "2026-01-09T16:30:00Z",
  "duration_minutes": 60,
  "category_stats": [
    {
      "category": "Work",
      "total_time_minutes": 30,
      "percentage": 50,
      "activity_count": 2
    }
  ],
  "tab_switches_by_hour": [
    {"hour": 15, "switches": 3},
    {"hour": 16, "switches": 1}
  ],
  "focus_stats": {
    "longest_focus_minutes": 20,
    "total_tab_switches": 4,
    "total_distracting_time_minutes": 10,
    "most_frequent_distraction": "https://youtube.com/",
    "productivity_score": 83.33
  },
  "ai_insights": [
    {
      "insight": "Excellent focus ability: 20 minute uninterrupted focus detected",
      "recommendation": "You have strong focus periods. Schedule deep work during these times.",
      "severity": "low"
    }
  ],
  "activity_count": 5
}
```

### Using Postman

1. **Import OpenAPI Spec**
   - Go to `http://localhost:8000/docs`
   - Copy the OpenAPI JSON
   - In Postman: File → Import from Text

2. **Or Create Collection Manually**
   ```
   Collection: Digital Behavior Mirror
   
   Endpoints:
   - POST /session/start
   - POST /session/{session_id}/end
   - POST /tab_activity
   - GET /session/{session_id}/summary
   - GET /sessions
   - GET /health
   ```

---

## Python Testing

### Using the API Client

```python
from backend.client import BehaviorMirrorClient

# Create client
client = BehaviorMirrorClient()

# Test health
print(client.get_health())

# Start session
session_id = client.start_session()
print(f"Session: {session_id}")

# Log activities
client.log_activity("https://github.com/", "Work", 20)
client.log_activity("https://youtube.com/", "Entertainment", 10)
client.log_activity("https://stackoverflow.com/", "Learning", 15)

# End session
result = client.end_session()
print(f"Duration: {result['duration_minutes']} min")

# Get summary
summary = client.get_summary()
print(f"Productivity: {summary['focus_stats']['productivity_score']}%")
```

### Running Tests

```bash
cd backend

# Generate sample data
python sample_data.py

# Run API client examples
python client.py
```

---

## Web Frontend Testing

### Test Scenario 1: Manual Activity Entry

1. Navigate to `http://localhost:3000`
2. Click "Start Session"
3. Enter the following URLs in sequence:
   - `https://github.com/` → Work
   - `https://youtube.com/` → Entertainment
   - `https://stackoverflow.com/` → Learning
   - `https://slack.com/` → Work
   - `https://twitter.com/` → Social
4. Click "End Session & View Results"
5. Verify:
   - Dashboard loads
   - Charts display categories correctly
   - Focus stats show correct calculations
   - AI insights are generated

### Test Scenario 2: View Session History

1. Click "Sessions" in navigation
2. Verify list of sessions displays
3. Click on a session to view its summary
4. Verify dashboard loads correctly

### Test Scenario 3: Responsive Design

1. Open DevTools (F12)
2. Test at these breakpoints:
   - Mobile: 375px
   - Tablet: 768px
   - Desktop: 1920px
3. Verify all elements are readable and clickable

---

## Chrome Extension Testing

### Test Scenario 1: Manual Start/Stop

1. Click extension icon
2. Verify status shows "Not tracking"
3. Click "Start Tracking"
4. Verify status shows "✓ Tracking active"
5. Verify session ID is displayed
6. Open multiple tabs and switch between them
7. Click "Stop Tracking"
8. Verify status shows "Session saved"

### Test Scenario 2: Passive Tracking

1. Click extension → "Start Tracking"
2. In a new tab, visit these sites in order:
   - github.com (stay 2 minutes)
   - youtube.com (stay 1 minute)
   - stackoverflow.com (stay 2 minutes)
   - twitter.com (stay 1 minute)
3. Click extension → "Stop Tracking"
4. Click "View Dashboard" button
5. Verify:
   - Dashboard opens with correct session
   - Site categorization is correct
   - Time spent per site is approximately correct

### Test Scenario 3: Extension Persistence

1. Start tracking
2. Close the extension popup
3. Switch tabs multiple times
4. Open the extension popup again
5. Verify tracking is still active
6. Verify session ID remains the same

---

## Performance Testing

### Load Testing

```bash
# Install locust
pip install locust

# Create locustfile.py
```

```python
from locust import HttpUser, task, between

class APIUser(HttpUser):
    wait_time = between(1, 3)
    
    @task
    def health(self):
        self.client.get("/health")
    
    @task
    def start_session(self):
        self.client.post("/session/start")
    
    @task
    def list_sessions(self):
        self.client.get("/sessions")
```

```bash
# Run load test
locust -f locustfile.py --host=http://localhost:8000
# Open http://localhost:8089
```

### Browser Performance

1. Open DevTools → Performance tab
2. Record loading dashboard page
3. Check metrics:
   - First Contentful Paint (FCP): < 2s
   - Largest Contentful Paint (LCP): < 3s
   - Cumulative Layout Shift (CLS): < 0.1

---

## Data Validation Testing

### Test Valid Category Auto-Categorization

```bash
# Test Work category
curl -X POST http://localhost:8000/tab_activity \
  -H "Content-Type: application/json" \
  -d '{
    "session_id": "test-session-id",
    "url": "https://github.com/",
    "category": "",
    "start_time": "2026-01-09T15:30:00Z",
    "end_time": "2026-01-09T15:40:00Z"
  }'
# Should auto-categorize as "Work"
```

### Test Invalid Input Handling

```bash
# Test missing required field
curl -X POST http://localhost:8000/tab_activity \
  -H "Content-Type: application/json" \
  -d '{
    "session_id": "test-session-id",
    "category": "Work"
  }'
# Should return 422 Unprocessable Entity

# Test invalid session ID
curl http://localhost:8000/session/invalid-id/summary
# Should return 404 Not Found
```

---

## Database Testing

### Verify Tables

```bash
cd backend
sqlite3 behavior_mirror.db

# List tables
.tables

# Check schema
.schema session
.schema tab_activity

# Count records
SELECT COUNT(*) FROM session;
SELECT COUNT(*) FROM tab_activity;

# View sample data
SELECT * FROM session LIMIT 5;
SELECT * FROM tab_activity LIMIT 5;
```

### Verify Foreign Key Relationships

```sql
-- Check that all tab_activity records have valid session_id
SELECT ta.id, ta.session_id 
FROM tab_activity ta 
LEFT JOIN session s ON ta.session_id = s.id 
WHERE s.id IS NULL;
-- Should return no rows
```

---

## UI/UX Testing Checklist

- [ ] Landing page loads quickly
- [ ] "Start Session" button is prominent
- [ ] Session ID is easily visible after starting
- [ ] Activity input form is intuitive
- [ ] Category dropdown has all 5 options
- [ ] Charts load and display data correctly
- [ ] Focus stats are visible and readable
- [ ] AI insights appear with proper styling
- [ ] Navigation links work correctly
- [ ] Responsive design works on mobile
- [ ] No console errors (F12)
- [ ] All text is readable (sufficient contrast)
- [ ] Buttons are clickable with adequate size
- [ ] Loading states show feedback to user
- [ ] Error messages are clear

---

## Test Results Summary

### Example Test Run

```
API Tests:
✓ Health check
✓ Session start
✓ Tab activity logging (x5)
✓ Session end
✓ Get summary
✓ List sessions

Frontend Tests:
✓ Landing page loads
✓ Session start/end
✓ Dashboard displays charts
✓ AI insights appear
✓ Sessions page works

Extension Tests:
✓ Popup loads
✓ Start/stop tracking
✓ Passive tracking works
✓ Session persistence

Database Tests:
✓ Tables created correctly
✓ Foreign keys intact
✓ Data integrity verified

Performance Tests:
✓ API response < 200ms
✓ Frontend load < 3s
✓ Extension icon responsive

Total: 29/29 tests passed ✅
```

---

## Continuous Testing (CI/CD)

### GitHub Actions Example

Create `.github/workflows/test.yml`:

```yaml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v2
      
      - name: Set up Python
        uses: actions/setup-python@v2
        with:
          python-version: '3.10'
      
      - name: Install backend dependencies
        run: |
          cd backend
          pip install -r requirements.txt
      
      - name: Run API tests
        run: |
          cd backend
          python -m pytest
      
      - name: Set up Node
        uses: actions/setup-node@v2
        with:
          node-version: '16'
      
      - name: Install frontend dependencies
        run: |
          cd frontend
          npm install
      
      - name: Build frontend
        run: |
          cd frontend
          npm run build
```

---

## Test Data Cleanup

### Clear All Sessions

```bash
cd backend
rm behavior_mirror.db
python -c "from database import init_db; init_db()"
```

### Reset to Fresh State

```bash
# Backend
cd backend
rm behavior_mirror.db
python -c "from database import init_db; init_db()"

# Frontend (clear localStorage)
# In browser console:
localStorage.clear()
```

---

**Note**: All tests should pass before pushing to production. Use this guide during development and before each release.
