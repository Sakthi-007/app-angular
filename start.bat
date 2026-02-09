@echo off
REM HashedIn Meme App - Quick Start Script (Windows)

echo Starting HashedIn Meme App...

REM Check and install server dependencies
if not exist "server\node_modules\" (
  echo Installing server dependencies...
  cd server
  call npm install
  cd ..
) else (
  echo Server dependencies already installed
)

REM Check and install Angular dependencies
if not exist "node_modules\" (
  echo Installing Angular dependencies...
  call npm install
) else (
  echo Angular dependencies already installed
)

REM Start servers
echo Starting JSON Server on port 3000...
start "JSON Server" cmd /k "cd server && npm start"

timeout /t 3 /nobreak

echo Starting Angular app on port 4200...
call ng serve
