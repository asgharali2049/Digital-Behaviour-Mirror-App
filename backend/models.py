from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

# Session Models
class SessionCreate(BaseModel):
    pass

class SessionEnd(BaseModel):
    pass

class SessionResponse(BaseModel):
    id: str
    start_time: str
    end_time: Optional[str]
    duration_minutes: Optional[int]
    
    class Config:
        from_attributes = True

# Tab Activity Models
class TabActivityCreate(BaseModel):
    session_id: str
    url: str
    category: str
    start_time: str
    end_time: str

class TabActivityResponse(BaseModel):
    id: int
    session_id: str
    url: str
    category: str
    start_time: str
    end_time: Optional[str]
    duration_seconds: Optional[int]
    
    class Config:
        from_attributes = True

# Analytics Models
class CategoryStats(BaseModel):
    category: str
    total_time_minutes: float
    percentage: float
    activity_count: int

class TabSwitchData(BaseModel):
    hour: int
    switches: int

class FocusStats(BaseModel):
    longest_focus_minutes: float
    total_tab_switches: int
    total_distracting_time_minutes: float
    most_frequent_distraction: str
    productivity_score: float

class SessionSummary(BaseModel):
    session_id: str
    start_time: str
    end_time: Optional[str]
    duration_minutes: Optional[int]
    category_stats: List[CategoryStats]
    tab_switches_by_hour: List[TabSwitchData]
    focus_stats: FocusStats
    ai_insights: List[str]

class AIInsight(BaseModel):
    insight: str
    recommendation: str
    severity: str  # low, medium, high
