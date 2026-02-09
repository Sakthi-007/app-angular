# 🚀 Quick Start Guide - HashedIn Meme App

## Prerequisites
- Node.js (v18 or higher)
- Angular CLI (`npm install -g @angular/cli`)

## Installation

### 1. Install Dependencies

```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd server
npm install
cd ..
```

## Running the Application

### Option 1: Quick Start (Recommended)

**Windows:**
```bash
.\start.bat
```

**Mac/Linux:**
```bash
chmod +x start.sh
./start.sh
```

This will start both backend and frontend automatically!

### Option 2: Manual Start

**Terminal 1 - Backend:**
```bash
cd server
npm start
```
Backend runs on http://localhost:3000

**Terminal 2 - Frontend:**
```bash
ng serve
```
Frontend runs on http://localhost:4200

## Login Credentials

### Regular User
- Email: `john.doe@hashedin.com`
- Password: `password123`
- Can: View, create, edit own posts, like, bookmark

### Admin User
- Email: `admin@hashedin.com`
- Password: `admin123`
- Can: All user actions + moderate flags, delete/restore posts

### Another User
- Email: `jane.smith@hashedin.com`
- Password: `password123`
- Team: Emerald (different from John's Sapphire)

## Features to Test

### 1. Authentication
- [ ] Register new user
- [ ] Login with credentials
- [ ] Logout
- [ ] Protected routes redirect to login

### 2. Feed
- [ ] View all memes
- [ ] Filter by team (Sapphire, Emerald, Ruby)
- [ ] Filter by mood (funny, sarcastic, wholesome, chaotic,relatable)
- [ ] Search by text
- [ ] Sort (newest, oldest, most liked)
- [ ] Query params update URL

### 3. Create Meme
- [ ] Click "Compose" in navbar
- [ ] Add optional title
- [ ] Add body with spoilers: `||spoiler text||`
- [ ] Select mood
- [ ] Add tags (press Enter or click + Add)
- [ ] Draft auto-saves every 3 seconds
- [ ] Post meme
- [ ] Unsaved changes warning when navigating away

### 4. View Meme Detail
- [ ] Click on any meme in feed
- [ ] See full post with author, team, timestamp
- [ ] Reveal/hide spoilers individually
- [ ] Expand/collapse all spoilers
- [ ] Like/unlike
- [ ] Bookmark/unbookmark
- [ ] Copy link
- [ ] Edit (if you own it)
- [ ] Delete (if you own it or admin)
- [ ] Report (flag)

### 5. Edit Meme
- [ ] Click "Edit" on your own post
- [ ] Form pre-filled with existing data
- [ ] Draft auto-saves to localStorage
- [ ] "Restore Original" clears draft
- [ ] Save changes
- [ ] Permission check (redirects if not owner)

### 6. Profile
- [ ] Click "Profile" in navbar
- [ ] See your info (name, email, team, role)
- [ ] Navigate to "Liked Memes"
- [ ] Navigate to "Saved Memes"
- [ ] Logout

### 7. Liked & Saved
- [ ] View all memes you liked
- [ ] View all memes you bookmarked
- [ ] Click to view detail
- [ ] Empty state when no memes

### 8. Admin Moderation (admin only)
- [ ] Filter: Open Flags / Closed Flags / All
- [ ] See flag reason and reporter
- [ ] View post preview
- [ ] "View Full Post" opens in new tab
- [ ] "Close Flag" marks as resolved
- [ ] "Delete Post" soft-deletes + closes flag
- [ ] "Restore Post" undeletes

## Project Structure

```
hashedin-meme-app/
├── src/
│   ├── app/
│   │   ├── core/           # Guards, interceptors, auth service
│   │   ├── features/       # Feature modules (auth, feed, post, etc.)
│   │   ├── services/       # HTTP services
│   │   ├── shared/         # Reusable components, pipes
│   │   └── models/         # TypeScript interfaces
│   └── environments/       # API URL config
├── server/
│   ├── server.js           # Express + json-server
│   ├── db.json            # Database & seed data
│   └── package.json
└── README.md
```

## API Endpoints

### Authentication
- `POST /register` - Create new user
- `POST /login` - Login and get JWT token

### Posts
- `GET /posts` - Get all posts (with filters)
- `GET /posts/:id` - Get single post
- `POST /posts` - Create post
- `PATCH /posts/:id` - Update post
- `DELETE /posts/:id` - Delete post (sets deleted flag)

### Likes
- `GET /likes?postId=X` - Get likes for post
- `GET /likes?userId=X` - Get user's likes
- `POST /likes` - Like a post
- `DELETE /likes/:id` - Unlike

### Bookmarks
- `GET /bookmarks?postId=X` - Get bookmarks for post
- `GET /bookmarks?userId=X` - Get user's bookmarks
- `POST /bookmarks` - Bookmark a post
- `DELETE /bookmarks/:id` - Remove bookmark

### Flags
- `GET /flags` - Get all flags (admin)
- `GET /flags?status=open` - Get open flags
- `POST /flags` - Report a post
- `PATCH /flags/:id` - Close a flag

## Troubleshooting

### Backend won't start
- Check if port 3000 is available
- Run `npm install` in server folder
- Check for errors in terminal

### Frontend won't start
- Check if port 4200 is available
- Run `npm install` in root folder
- Clear node_modules and reinstall

### Login not working
- Ensure backend is running on port 3000
- Check browser console for errors
- Verify credentials match db.json

### Posts not loading
- Check Network tab in browser DevTools
- Verify API URL in src/environments/environment.ts
- Ensure backend has seed data in server/db.json

### Drafts not saving
- Check browser localStorage (DevTools > Application > Local Storage)
- Draft keys: `draft:<userId>:new` or `draft:<userId>:post:<postId>`

## Technology Stack

- **Frontend**: Angular 19.2, TypeScript 5.7, RxJS 7.8
- **Backend**: json-server 0.17.4, json-server-auth 2.1.0, Express 4.18.2
- **Auth**: JWT tokens in localStorage
- **Styling**: Custom CSS with Flexbox/Grid

## Useful Commands

```bash
# Start backend
cd server && npm start

# Start frontend
ng serve

# Build for production
ng build

# Run tests (when implemented)
ng test

# Check for TypeScript errors
ng build --configuration production
```

## Demo Workflow

1. **Login** as john.doe@hashedin.com
2. **Browse** feed with filters
3. **Compose** a new meme with spoilers
4. **Like** someone else's meme
5. **Bookmark** for later
6. **Edit** your own meme
7. **View Profile** and see liked/saved
8. **Logout** and login as admin
9. **Navigate to Admin** moderation
10. **Flag** a post and close the flag

## Support

For issues or questions, check:
- PROJECT_COMPLETE.md - Full feature list
- WHAT_HAS_BEEN_BUILT.md - Implementation details
- IMPLEMENTATION_GUIDE.md - Development guide

---

**Happy Meme-ing! 🎭**
