"""
Quick start script to run all services for Digital Behavior Mirror
"""

import subprocess
import os
import sys
from pathlib import Path

def run_command(cmd, cwd=None, name=""):
    """Run a command in a subprocess"""
    print(f"\n{'='*60}")
    print(f"Starting: {name}")
    print(f"{'='*60}")
    try:
        subprocess.run(cmd, cwd=cwd, shell=True)
    except KeyboardInterrupt:
        print(f"\nStopped: {name}")

def main():
    print("""
╔═══════════════════════════════════════════════════════════╗
║       Digital Behavior Mirror - Quick Start               ║
║       Running all services in development mode            ║
╚═══════════════════════════════════════════════════════════╝
    """)

    # Get the project root
    script_dir = Path(__file__).parent
    backend_dir = script_dir / "backend"
    frontend_dir = script_dir / "frontend"

    print("\nSetup Guide:")
    print("-" * 60)
    print("1. Backend:  cd backend && source venv/bin/activate && uvicorn main:app --reload")
    print("2. Frontend: cd frontend && npm run dev")
    print("3. Extension: chrome://extensions → Load unpacked → select 'extension' folder")
    print("\n4. (Optional) Generate sample data: python backend/sample_data.py")
    print("-" * 60)

    print("\n✓ Backend API:    http://localhost:8000")
    print("✓ Frontend:       http://localhost:3000")
    print("✓ API Docs:       http://localhost:8000/docs")
    print("✓ Extension Icon: Click to start tracking")

    print("\n\nStart each service in a separate terminal/tab:")
    print("1. Terminal 1 - Backend:")
    print(f"   cd backend && source venv/bin/activate && uvicorn main:app --reload")
    print("\n2. Terminal 2 - Frontend:")
    print(f"   cd frontend && npm run dev")
    print("\n3. Chrome - Extension:")
    print(f"   chrome://extensions → Load unpacked → select 'extension' folder")

if __name__ == "__main__":
    main()
