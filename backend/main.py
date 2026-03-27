from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from datetime import datetime, timedelta
from typing import List
import uuid
import json

from database import init_db, get_db, dict_from_row
from models import (
    SessionCreate, SessionEnd, SessionResponse, TabActivityCreate,
    TabActivityResponse, SessionSummary, CategoryStats, TabSwitchData,
    FocusStats, AIInsight
)
from insights import (
    categorize_url, calculate_focus_stats, generate_ai_insights,
    categorize_tabs_by_hour, get_category_stats
)

# Initialize FastAPI app
app = FastAPI(title="Digital Behavior Mirror API", version="1.0.0")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize database on startup
@app.on_event("startup")
async def startup():
    init_db()

# ============= SESSION ENDPOINTS =============

@app.post("/session/start", response_model=dict)
async def start_session():
    """Start a new tracking session."""
    session_id = str(uuid.uuid4())
    start_time = datetime.utcnow().isoformat() + "Z"
    
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO session (id, start_time) VALUES (?, ?)",
            (session_id, start_time)
        )
        conn.commit()
    
    return {
        "session_id": session_id,
        "start_time": start_time,
        "message": "Session started successfully"
    }

@app.post("/session/{session_id}/end", response_model=dict)
async def end_session(session_id: str):
    """End a tracking session and calculate duration."""
    with get_db() as conn:
        cursor = conn.cursor()
        
        # Get session
        cursor.execute("SELECT * FROM session WHERE id = ?", (session_id,))
        session = cursor.fetchone()
        
        if not session:
            raise HTTPException(status_code=404, detail="Session not found")
        
        # Update session end time
        end_time = datetime.utcnow().isoformat() + "Z"
        start_time = datetime.fromisoformat(session['start_time'].replace('Z', '+00:00'))
        end_time_dt = datetime.fromisoformat(end_time.replace('Z', '+00:00'))
        duration_minutes = int((end_time_dt - start_time).total_seconds() / 60)
        
        cursor.execute(
            "UPDATE session SET end_time = ?, duration_minutes = ? WHERE id = ?",
            (end_time, duration_minutes, session_id)
        )
        conn.commit()
    
    return {
        "session_id": session_id,
        "end_time": end_time,
        "duration_minutes": duration_minutes,
        "message": "Session ended successfully"
    }

# ============= TAB ACTIVITY ENDPOINTS =============

@app.post("/tab_activity", response_model=dict)
async def log_tab_activity(activity: TabActivityCreate):
    """Log a tab activity with automatic categorization."""
    # Auto-categorize if not provided
    category = activity.category if activity.category else categorize_url(activity.url)
    
    # Calculate duration
    start_dt = datetime.fromisoformat(activity.start_time.replace('Z', '+00:00'))
    end_dt = datetime.fromisoformat(activity.end_time.replace('Z', '+00:00'))
    duration_seconds = int((end_dt - start_dt).total_seconds())
    
    with get_db() as conn:
        cursor = conn.cursor()
        
        # Verify session exists
        cursor.execute("SELECT id FROM session WHERE id = ?", (activity.session_id,))
        if not cursor.fetchone():
            raise HTTPException(status_code=404, detail="Session not found")
        
        # Insert tab activity
        cursor.execute(
            """INSERT INTO tab_activity 
               (session_id, url, category, start_time, end_time, duration_seconds)
               VALUES (?, ?, ?, ?, ?, ?)""",
            (activity.session_id, activity.url, category, activity.start_time, 
             activity.end_time, duration_seconds)
        )
        conn.commit()
        activity_id = cursor.lastrowid
    
    return {
        "id": activity_id,
        "session_id": activity.session_id,
        "url": activity.url,
        "category": category,
        "duration_seconds": duration_seconds,
        "message": "Activity logged successfully"
    }

# ============= ANALYTICS ENDPOINTS =============

@app.get("/session/{session_id}/summary", response_model=dict)
async def get_session_summary(session_id: str):
    """Get complete session summary with analytics and insights."""
    with get_db() as conn:
        cursor = conn.cursor()
        
        # Get session
        cursor.execute("SELECT * FROM session WHERE id = ?", (session_id,))
        session = cursor.fetchone()
        
        if not session:
            raise HTTPException(status_code=404, detail="Session not found")
        
        # Get all activities for this session
        cursor.execute(
            """SELECT id, session_id, url, category, start_time, end_time, duration_seconds 
               FROM tab_activity WHERE session_id = ?
               ORDER BY start_time ASC""",
            (session_id,)
        )
        activities = [dict_from_row(row) for row in cursor.fetchall()]
    
    # Convert to list of dicts for processing
    activities_list = list(activities) if activities else []
    
    # Calculate statistics
    category_stats = get_category_stats(activities_list)
    tab_switches = categorize_tabs_by_hour(activities_list)
    focus_stats_dict = calculate_focus_stats(activities_list)
    ai_insights = generate_ai_insights(activities_list, focus_stats_dict)
    
    # Build summary
    summary = {
        "session_id": session_id,
        "start_time": session['start_time'],
        "end_time": session['end_time'],
        "duration_minutes": session['duration_minutes'],
        "category_stats": category_stats,
        "tab_switches_by_hour": tab_switches,
        "focus_stats": {
            "longest_focus_minutes": focus_stats_dict['longest_focus_minutes'],
            "total_tab_switches": focus_stats_dict['total_tab_switches'],
            "total_distracting_time_minutes": focus_stats_dict['total_distracting_time_minutes'],
            "most_frequent_distraction": focus_stats_dict['most_frequent_distraction'],
            "productivity_score": focus_stats_dict['productivity_score']
        },
        "ai_insights": ai_insights,
        "activity_count": len(activities_list)
    }
    
    return summary

@app.get("/session/{session_id}/activities", response_model=List[dict])
async def get_session_activities(session_id: str):
    """Get all activities for a session."""
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute(
            """SELECT id, session_id, url, category, start_time, end_time, duration_seconds 
               FROM tab_activity WHERE session_id = ?
               ORDER BY start_time ASC""",
            (session_id,)
        )
        activities = [dict_from_row(row) for row in cursor.fetchall()]
    
    if not activities:
        return []
    
    return list(activities)

@app.get("/sessions", response_model=List[dict])
async def list_sessions(limit: int = 20):
    """List recent sessions."""
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute(
            """SELECT id, start_time, end_time, duration_minutes 
               FROM session 
               ORDER BY start_time DESC 
               LIMIT ?""",
            (limit,)
        )
        sessions = [dict_from_row(row) for row in cursor.fetchall()]
    
    return list(sessions)

# ============= HEALTH CHECK =============

@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {
        "status": "healthy",
        "timestamp": datetime.utcnow().isoformat() + "Z"
    }

# ============= ROOT ENDPOINT =============

@app.get("/")
async def root():
    """Root endpoint with API documentation."""
    return {
        "name": "Digital Behavior Mirror API",
        "version": "1.0.0",
        "endpoints": {
            "POST /session/start": "Start a new tracking session",
            "POST /session/{session_id}/end": "End a tracking session",
            "POST /tab_activity": "Log a tab activity",
            "GET /session/{session_id}/summary": "Get session summary with analytics",
            "GET /session/{session_id}/activities": "Get all activities in a session",
            "GET /sessions": "List recent sessions",
            "GET /health": "Health check"
        }
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
