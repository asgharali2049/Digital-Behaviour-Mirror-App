"""
API client utilities for testing the backend
"""

import requests
import json
from datetime import datetime, timedelta
from typing import Optional

class BehaviorMirrorClient:
    def __init__(self, api_url: str = "http://localhost:8000"):
        self.api_url = api_url
        self.session_id = None

    def start_session(self) -> str:
        """Start a new tracking session"""
        response = requests.post(f"{self.api_url}/session/start")
        data = response.json()
        self.session_id = data["session_id"]
        return self.session_id

    def end_session(self, session_id: Optional[str] = None) -> dict:
        """End the tracking session"""
        sid = session_id or self.session_id
        response = requests.post(f"{self.api_url}/session/{sid}/end")
        return response.json()

    def log_activity(
        self,
        url: str,
        category: str = "Other",
        duration_minutes: int = 5,
        session_id: Optional[str] = None,
    ) -> dict:
        """Log a tab activity"""
        sid = session_id or self.session_id
        start_time = datetime.utcnow()
        end_time = start_time + timedelta(minutes=duration_minutes)

        response = requests.post(
            f"{self.api_url}/tab_activity",
            json={
                "session_id": sid,
                "url": url,
                "category": category,
                "start_time": start_time.isoformat() + "Z",
                "end_time": end_time.isoformat() + "Z",
            },
        )
        return response.json()

    def get_summary(self, session_id: Optional[str] = None) -> dict:
        """Get session summary with analytics"""
        sid = session_id or self.session_id
        response = requests.get(f"{self.api_url}/session/{sid}/summary")
        return response.json()

    def list_sessions(self, limit: int = 20) -> list:
        """List recent sessions"""
        response = requests.get(f"{self.api_url}/sessions", params={"limit": limit})
        return response.json()

    def get_health(self) -> dict:
        """Check API health"""
        response = requests.get(f"{self.api_url}/health")
        return response.json()


# Example usage
if __name__ == "__main__":
    client = BehaviorMirrorClient()

    # Check health
    print("Health:", client.get_health())

    # Start session
    print("\nStarting session...")
    session_id = client.start_session()
    print(f"Session ID: {session_id}")

    # Log some activities
    print("\nLogging activities...")
    client.log_activity("https://github.com/", "Work", 20)
    client.log_activity("https://youtube.com/", "Entertainment", 10)
    client.log_activity("https://slack.com/", "Work", 15)

    # End session
    print("\nEnding session...")
    result = client.end_session()
    print(f"Duration: {result['duration_minutes']} minutes")

    # Get summary
    print("\nGetting summary...")
    summary = client.get_summary()
    print(json.dumps(summary, indent=2))

    # List sessions
    print("\nRecent sessions:")
    sessions = client.list_sessions()
    for s in sessions[:3]:
        print(f"  - {s['id']} ({s['duration_minutes']} min)")
