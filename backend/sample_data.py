"""
Sample data generator for Digital Behavior Mirror
Creates realistic test sessions with various browsing patterns
"""

import requests
from datetime import datetime, timedelta
import json
import random

API_URL = "http://localhost:8000"

# Sample sites organized by category
SAMPLE_SITES = {
    "Work": [
        "https://github.com/",
        "https://stackoverflow.com/",
        "https://jira.atlassian.com/",
        "https://slack.com/",
        "https://gmail.com/",
        "https://notion.so/",
        "https://trello.com/",
    ],
    "Learning": [
        "https://coursera.org/",
        "https://udemy.com/",
        "https://www.khanacademy.org/",
        "https://w3schools.com/",
        "https://mdn.mozilla.org/",
        "https://codecademy.com/",
    ],
    "Social": [
        "https://facebook.com/",
        "https://twitter.com/",
        "https://reddit.com/",
        "https://linkedin.com/",
        "https://discord.com/",
        "https://instagram.com/",
    ],
    "Entertainment": [
        "https://netflix.com/",
        "https://youtube.com/",
        "https://twitch.tv/",
        "https://hulu.com/",
        "https://spotify.com/",
    ],
    "Other": [
        "https://weather.com/",
        "https://news.google.com/",
        "https://maps.google.com/",
    ],
}


def create_realistic_session():
    """Create a realistic browsing session with patterns"""
    print("Creating realistic session...")

    # Start session
    resp = requests.post(f"{API_URL}/session/start")
    if resp.status_code != 200:
        print("❌ Failed to start session")
        return

    session_id = resp.json()["session_id"]
    print(f"✓ Session started: {session_id}")

    # Base time for session
    base_time = datetime.utcnow() - timedelta(hours=2)

    # Simulate a realistic 2-hour browsing pattern
    activities = []

    # Morning routine: Work focus (40 min)
    activities.extend([
        ("https://github.com/", "Work", 15),
        ("https://slack.com/", "Work", 5),
        ("https://github.com/", "Work", 15),
        ("https://stackoverflow.com/", "Work", 5),
    ])

    # Mid-morning break: Social media (10 min)
    activities.extend([
        ("https://twitter.com/", "Social", 5),
        ("https://reddit.com/", "Social", 5),
    ])

    # Focus time: Learning (25 min)
    activities.extend([
        ("https://udemy.com/", "Learning", 15),
        ("https://w3schools.com/", "Learning", 10),
    ])

    # Lunch break: Entertainment (15 min)
    activities.extend([
        ("https://youtube.com/", "Entertainment", 10),
        ("https://netflix.com/", "Entertainment", 5),
    ])

    # Afternoon work: Work (30 min)
    activities.extend([
        ("https://gmail.com/", "Work", 5),
        ("https://notion.so/", "Work", 15),
        ("https://jira.atlassian.com/", "Work", 10),
    ])

    # Afternoon distraction: Social (10 min)
    activities.extend([
        ("https://instagram.com/", "Social", 5),
        ("https://discord.com/", "Social", 5),
    ])

    # Final work push (20 min)
    activities.extend([
        ("https://github.com/", "Work", 20),
    ])

    # Log all activities
    current_time = base_time
    for url, category, minutes in activities:
        start_time = current_time
        end_time = current_time + timedelta(minutes=minutes)

        response = requests.post(f"{API_URL}/tab_activity", json={
            "session_id": session_id,
            "url": url,
            "category": category,
            "start_time": start_time.isoformat() + "Z",
            "end_time": end_time.isoformat() + "Z",
        })

        if response.status_code == 200:
            print(f"  ✓ Logged: {category:15} {url:30} ({minutes}m)")
        else:
            print(f"  ❌ Failed to log activity: {url}")

        current_time = end_time

    # End session
    end_resp = requests.post(f"{API_URL}/session/{session_id}/end")
    if end_resp.status_code == 200:
        print(f"\n✓ Session ended")
        print(f"\nView results at: http://localhost:3000/dashboard?session={session_id}")
        print(f"Or check API: http://localhost:8000/session/{session_id}/summary")
        return session_id
    else:
        print("❌ Failed to end session")
        return None


def create_focused_session():
    """Create a session with high focus (low distractions)"""
    print("\nCreating high-focus session...")

    resp = requests.post(f"{API_URL}/session/start")
    if resp.status_code != 200:
        print("❌ Failed to start session")
        return

    session_id = resp.json()["session_id"]
    print(f"✓ Session started: {session_id}")

    base_time = datetime.utcnow() - timedelta(hours=1, minutes=30)

    # 90 minutes of focused work with minimal switching
    activities = [
        ("https://github.com/", "Work", 45),
        ("https://stackoverflow.com/", "Learning", 20),
        ("https://github.com/", "Work", 25),
    ]

    current_time = base_time
    for url, category, minutes in activities:
        start_time = current_time
        end_time = current_time + timedelta(minutes=minutes)

        requests.post(f"{API_URL}/tab_activity", json={
            "session_id": session_id,
            "url": url,
            "category": category,
            "start_time": start_time.isoformat() + "Z",
            "end_time": end_time.isoformat() + "Z",
        })

        print(f"  ✓ Logged: {category:15} {minutes}m focus block")
        current_time = end_time

    requests.post(f"{API_URL}/session/{session_id}/end")
    print(f"\n✓ Session ended (High focus session)")
    print(f"View results at: http://localhost:3000/dashboard?session={session_id}")
    return session_id


def create_distracted_session():
    """Create a session with high distraction (low productivity)"""
    print("\nCreating low-focus session...")

    resp = requests.post(f"{API_URL}/session/start")
    if resp.status_code != 200:
        print("❌ Failed to start session")
        return

    session_id = resp.json()["session_id"]
    print(f"✓ Session started: {session_id}")

    base_time = datetime.utcnow() - timedelta(hours=1)

    # 60 minutes with lots of switching between work and distractions
    activities = [
        ("https://github.com/", "Work", 5),
        ("https://youtube.com/", "Entertainment", 3),
        ("https://slack.com/", "Work", 4),
        ("https://twitter.com/", "Social", 3),
        ("https://notion.so/", "Work", 5),
        ("https://reddit.com/", "Social", 4),
        ("https://github.com/", "Work", 5),
        ("https://netflix.com/", "Entertainment", 5),
        ("https://stackoverflow.com/", "Learning", 5),
        ("https://instagram.com/", "Social", 4),
        ("https://jira.atlassian.com/", "Work", 5),
        ("https://youtube.com/", "Entertainment", 3),
    ]

    current_time = base_time
    for url, category, minutes in activities:
        start_time = current_time
        end_time = current_time + timedelta(minutes=minutes)

        requests.post(f"{API_URL}/tab_activity", json={
            "session_id": session_id,
            "url": url,
            "category": category,
            "start_time": start_time.isoformat() + "Z",
            "end_time": end_time.isoformat() + "Z",
        })

        print(f"  ✓ Logged: {category:15} {minutes}m")
        current_time = end_time

    requests.post(f"{API_URL}/session/{session_id}/end")
    print(f"\n✓ Session ended (Low focus session)")
    print(f"View results at: http://localhost:3000/dashboard?session={session_id}")
    return session_id


def main():
    print("=" * 60)
    print("Digital Behavior Mirror - Sample Data Generator")
    print("=" * 60)
    print(f"\nAPI URL: {API_URL}")
    print(f"Time: {datetime.utcnow().isoformat()}\n")

    try:
        # Create different types of sessions
        sessions = []

        # Session 1: Realistic balanced session
        s1 = create_realistic_session()
        if s1:
            sessions.append(("Realistic", s1))

        # Session 2: High focus session
        s2 = create_focused_session()
        if s2:
            sessions.append(("High Focus", s2))

        # Session 3: Low focus session
        s3 = create_distracted_session()
        if s3:
            sessions.append(("Low Focus", s3))

        print("\n" + "=" * 60)
        print("Summary")
        print("=" * 60)
        for session_type, session_id in sessions:
            print(f"✓ {session_type:20} - {session_id}")

        print(f"\nView all sessions at: http://localhost:3000/sessions")
        print("\n✅ Sample data generation complete!")

    except requests.exceptions.ConnectionError:
        print("❌ Error: Cannot connect to API at", API_URL)
        print("   Make sure the backend is running:")
        print("   cd backend && uvicorn main:app --reload")
    except Exception as e:
        print(f"❌ Error: {e}")


if __name__ == "__main__":
    main()
