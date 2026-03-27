#!/bin/bash

# Digital Behavior Mirror - Linux/macOS Setup Script

echo ""
echo "===================================================="
echo "Digital Behavior Mirror - Setup"
echo "===================================================="
echo ""

# Check if Python is installed
if ! command -v python3 &> /dev/null
then
    echo "ERROR: Python 3 is not installed"
    echo "Please install Python 3.8+ from https://www.python.org/"
    exit 1
fi

# Check if Node.js is installed
if ! command -v node &> /dev/null
then
    echo "ERROR: Node.js is not installed"
    echo "Please install Node.js 16+ from https://nodejs.org/"
    exit 1
fi

echo "Python and Node.js found. Continuing with setup..."
echo ""

# Setup Backend
echo "===================================================="
echo "Setting up Backend (Python/FastAPI)"
echo "===================================================="
cd backend

echo "Creating virtual environment..."
python3 -m venv venv

echo "Activating virtual environment..."
source venv/bin/activate

echo "Installing Python dependencies..."
pip install -r requirements.txt

echo "Initializing database..."
python -c "from database import init_db; init_db(); print('Database initialized successfully')"

cd ..
echo "Backend setup complete!"
echo ""

# Setup Frontend
echo "===================================================="
echo "Setting up Frontend (Next.js/React)"
echo "===================================================="
cd frontend

echo "Installing Node dependencies..."
npm install

cd ..
echo "Frontend setup complete!"
echo ""

# Summary
echo "===================================================="
echo "Setup Complete!"
echo "===================================================="
echo ""
echo "Next steps:"
echo ""
echo "1. Start Backend (in Terminal 1):"
echo "   cd backend"
echo "   source venv/bin/activate"
echo "   uvicorn main:app --reload"
echo ""
echo "2. Start Frontend (in Terminal 2):"
echo "   cd frontend"
echo "   npm run dev"
echo ""
echo "3. Load Chrome Extension:"
echo "   - Open chrome://extensions"
echo "   - Enable Developer Mode"
echo "   - Click 'Load unpacked'"
echo "   - Select the 'extension' folder"
echo ""
echo "4. (Optional) Generate Sample Data (in Terminal 3):"
echo "   cd backend"
echo "   python sample_data.py"
echo ""
echo "Access the app at: http://localhost:3000"
echo "API docs at: http://localhost:8000/docs"
echo ""
