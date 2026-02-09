#!/bin/bash

# HashedIn Meme App - Quick Start Script

echo "🚀 Starting HashedIn Meme App..."

# Check if node_modules exists in server
if [ ! -d "server/node_modules" ]; then
  echo "📦 Installing server dependencies..."
  cd server
  npm install
  cd ..
else
  echo "✅ Server dependencies already installed"
fi

# Check if node_modules exists in root
if [ ! -d "node_modules" ]; then
  echo "📦 Installing Angular dependencies..."
  npm install
else
  echo "✅ Angular dependencies already installed"
fi

# Start the backend server in the background
echo "🔧 Starting JSON Server (port 3000)..."
cd server
npm start &
SERVER_PID=$!
cd ..

# Wait for server to start
sleep 3

# Start Angular dev server
echo "🎨 Starting Angular app (port 4200)..."
ng serve

# Cleanup on exit
trap "kill $SERVER_PID" EXIT
