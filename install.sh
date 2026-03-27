#!/bin/bash

# Installation script for Digital Behavior Mirror

echo "Installing Digital Behavior Mirror..."
echo ""

# Create virtual environment for backend
echo "Setting up backend virtual environment..."
cd backend
python -m venv venv

# Activate virtual environment (Linux/Mac)
source venv/bin/activate

# Install backend dependencies
echo "Installing backend dependencies..."
pip install -r requirements.txt

# Initialize database
echo "Initializing database..."
python -c "from database import init_db; init_db(); print('Database initialized successfully')"

# Go back to root
cd ..

# Setup frontend
echo ""
echo "Setting up frontend..."
cd frontend

# Check if npm is installed
if ! command -v npm &> /dev/null
then
  echo "npm is not installed. Please install Node.js and npm first."
  exit 1
fi

echo "Installing frontend dependencies..."
npm install

# Go back to root
cd ..

echo ""
echo "✓ Installation complete!"
echo ""
echo "Next steps:"
echo "1. Start the backend: cd backend && source venv/bin/activate && uvicorn main:app --reload"
echo "2. Start the frontend: cd frontend && npm run dev"
echo "3. Load the extension: Open chrome://extensions and load the 'extension' folder"
echo ""
