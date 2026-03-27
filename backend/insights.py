"""
URL categorization and AI insights generation for Digital Behavior Mirror.
"""

import re
from typing import List, Dict, Tuple
from datetime import datetime

# URL patterns for categorization
CATEGORY_PATTERNS = {
    "Work": [
        r"(github\.com|gitlab\.com|jira|confluence|slack\.com|teams\.microsoft\.com|asana\.com|notion\.so|trello\.com)",
        r"(gmail\.com|outlook\.com|mail\.google\.com|stackoverflow\.com|documentation|docs\..*\.com)",
        r"(vscode\.dev|codepen\.io|repl\.it|codesandbox\.io)",
    ],
    "Learning": [
        r"(coursera|udemy|edx|codecademy|khan\.academy|w3schools|mdn\.mozilla|developer\.mozilla)",
        r"(youtube\.com/.*(?:learn|tutorial|course))",
        r"(linkedin\.com/learning|skillshare|duolingo|brilliant\.org)",
    ],
    "Social": [
        r"(facebook\.com|instagram\.com|twitter\.com|x\.com|tiktok\.com|reddit\.com|discord\.com)",
        r"(linkedin\.com(?!/learning)|quora\.com|medium\.com)",
    ],
    "Entertainment": [
        r"(netflix\.com|youtube\.com|twitch\.tv|hulu\.com|primevideo|disneyplus|spotify|soundcloud)",
        r"(steampowered\.com|xbox\.com|playstation\.com|epic\.games|game.*\.com)",
    ],
    "Other": [
        r".*",  # Default fallback
    ]
}

def categorize_url(url: str) -> str:
    """
    Categorize a URL into Work, Learning, Social, Entertainment, or Other.
    Uses rule-based matching with patterns.
    """
    url_lower = url.lower()
    
    for category, patterns in CATEGORY_PATTERNS.items():
        if category == "Other":
            continue
        for pattern in patterns:
            if re.search(pattern, url_lower):
                return category
    
    return "Other"

def calculate_focus_stats(tab_activities: List[Dict]) -> Dict:
    """
    Calculate focus-related statistics from tab activities.
    """
    if not tab_activities:
        return {
            "longest_focus_minutes": 0,
            "total_tab_switches": 0,
            "total_distracting_time_minutes": 0,
            "most_frequent_distraction": "N/A",
            "productivity_score": 0,
        }
    
    # Calculate longest uninterrupted focus
    sorted_activities = sorted(tab_activities, key=lambda x: x['start_time'])
    longest_focus = 0
    current_focus = 0
    
    for activity in sorted_activities:
        duration = activity.get('duration_seconds', 0) / 60
        if activity['category'] in ['Work', 'Learning']:
            current_focus += duration
            longest_focus = max(longest_focus, current_focus)
        else:
            current_focus = 0
    
    # Count distracting time
    distracting_categories = ['Social', 'Entertainment']
    total_distracting_time = sum(
        (a.get('duration_seconds', 0) / 60) for a in tab_activities 
        if a['category'] in distracting_categories
    )
    
    # Find most frequent distraction
    distraction_counts = {}
    for activity in tab_activities:
        if activity['category'] in distracting_categories:
            url = activity['url']
            distraction_counts[url] = distraction_counts.get(url, 0) + 1
    
    most_frequent_distraction = max(distraction_counts, key=distraction_counts.get) if distraction_counts else "N/A"
    
    # Calculate productivity score (0-100)
    total_time = sum((a.get('duration_seconds', 0) / 60) for a in tab_activities)
    productive_time = total_time - total_distracting_time
    productivity_score = (productive_time / total_time * 100) if total_time > 0 else 0
    
    return {
        "longest_focus_minutes": round(longest_focus, 2),
        "total_tab_switches": len(tab_activities) - 1 if len(tab_activities) > 0 else 0,
        "total_distracting_time_minutes": round(total_distracting_time, 2),
        "most_frequent_distraction": most_frequent_distraction,
        "productivity_score": round(productivity_score, 2),
    }

def generate_ai_insights(tab_activities: List[Dict], focus_stats: Dict) -> List[Dict]:
    """
    Generate AI-powered insights based on activity patterns.
    """
    insights = []
    
    if not tab_activities:
        return insights
    
    # Insight 1: Tab switching frequency
    if focus_stats['total_tab_switches'] > 30:
        insights.append({
            "insight": f"High tab switching detected: {focus_stats['total_tab_switches']} switches",
            "recommendation": "Try implementing 25-30 minute focus blocks with no tab switches. Use the Pomodoro technique.",
            "severity": "high"
        })
    elif focus_stats['total_tab_switches'] > 15:
        insights.append({
            "insight": f"Moderate tab switching: {focus_stats['total_tab_switches']} switches",
            "recommendation": "Consider batching similar tasks to reduce context switching.",
            "severity": "medium"
        })
    
    # Insight 2: Distraction time
    if focus_stats['total_distracting_time_minutes'] > 60:
        distracting_pct = (focus_stats['total_distracting_time_minutes'] / (focus_stats['total_distracting_time_minutes'] + focus_stats['longest_focus_minutes']) * 100) if (focus_stats['total_distracting_time_minutes'] + focus_stats['longest_focus_minutes']) > 0 else 0
        insights.append({
            "insight": f"High distraction time: {focus_stats['total_distracting_time_minutes']:.0f} minutes ({distracting_pct:.0f}% of session)",
            "recommendation": f"Your primary distraction is {focus_stats['most_frequent_distraction']}. Try blocking this site during focus hours.",
            "severity": "high"
        })
    
    # Insight 3: Focus capability
    if focus_stats['longest_focus_minutes'] > 45:
        insights.append({
            "insight": f"Excellent focus ability: {focus_stats['longest_focus_minutes']:.0f} minute uninterrupted focus detected",
            "recommendation": "You have strong focus periods. Schedule deep work during these times.",
            "severity": "low"
        })
    elif focus_stats['longest_focus_minutes'] < 10:
        insights.append({
            "insight": "Short focus periods detected",
            "recommendation": "You're switching contexts frequently. Try to extend focus periods gradually by 5 minutes each day.",
            "severity": "medium"
        })
    
    # Insight 4: Productivity score
    if focus_stats['productivity_score'] >= 80:
        insights.append({
            "insight": f"Excellent productivity: {focus_stats['productivity_score']:.0f}% productive time",
            "recommendation": "Keep up the good work! Try to maintain this balance.",
            "severity": "low"
        })
    elif focus_stats['productivity_score'] < 40:
        insights.append({
            "insight": f"Low productivity: {focus_stats['productivity_score']:.0f}% productive time",
            "recommendation": "Consider a digital detox session or implement website blockers for non-work hours.",
            "severity": "high"
        })
    
    # Insight 5: Pattern detection - time of day
    if len(insights) == 0:
        insights.append({
            "insight": "Session analysis complete",
            "recommendation": "Great job tracking your session. Review your data regularly to build better habits.",
            "severity": "low"
        })
    
    return insights

def categorize_tabs_by_hour(tab_activities: List[Dict]) -> List[Dict]:
    """
    Categorize tab switches by hour of the day.
    """
    hour_switches = {}
    
    for i, activity in enumerate(tab_activities):
        if i == 0:
            continue
        
        try:
            current_time = datetime.fromisoformat(activity['start_time'].replace('Z', '+00:00'))
            hour = current_time.hour
            hour_switches[hour] = hour_switches.get(hour, 0) + 1
        except:
            continue
    
    # Fill in all hours (0-23) with 0 if not present
    result = []
    for hour in range(24):
        result.append({
            "hour": hour,
            "switches": hour_switches.get(hour, 0)
        })
    
    return result

def get_category_stats(tab_activities: List[Dict]) -> List[Dict]:
    """
    Calculate statistics per category.
    """
    category_time = {}
    category_count = {}
    
    for activity in tab_activities:
        category = activity.get('category', 'Other')
        duration = activity.get('duration_seconds', 0) / 60  # Convert to minutes
        
        category_time[category] = category_time.get(category, 0) + duration
        category_count[category] = category_count.get(category, 0) + 1
    
    total_time = sum(category_time.values())
    
    stats = []
    for category in ['Work', 'Learning', 'Social', 'Entertainment', 'Other']:
        if category in category_time:
            stats.append({
                "category": category,
                "total_time_minutes": round(category_time[category], 2),
                "percentage": round((category_time[category] / total_time * 100) if total_time > 0 else 0, 2),
                "activity_count": category_count[category]
            })
    
    return sorted(stats, key=lambda x: x['total_time_minutes'], reverse=True)
