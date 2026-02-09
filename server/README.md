# HashedIn Meme App - Backend Server

JSON Server with authentication for the HashedIn Meme App.

## Setup

```bash
cd server
npm install
```

## Running the Server

```bash
npm start
# or for development with auto-reload
npm run dev
```

Server runs on: `http://localhost:3000`

## Default Credentials

**Regular Users:**
- Email: `john.doe@hashedin.com` | Password: `password123`
- Email: `jane.smith@hashedin.com` | Password: `password123`

**Admin:**
- Email: `admin@hashedin.com` | Password: `password123`

## API Endpoints

### Authentication
- `POST /register` - Register new user
  ```json
  {
    "email": "user@hashedin.com",
    "password": "password123",
    "name": "User Name",
    "team": "Engineering",
    "role": "user"
  }
  ```

- `POST /login` - Login
  ```json
  {
    "email": "user@hashedin.com",
    "password": "password123"
  }
  ```
  Returns: `{ "accessToken": "...", "user": {...} }`

### Resources

All authenticated requests must include:
```
Authorization: Bearer <accessToken>
```

- `GET /posts` - Get all posts
- `GET /posts/:id` - Get post by ID
- `POST /posts` - Create post (authenticated)
- `PATCH /posts/:id` - Update post (owner or admin)
- `DELETE /posts/:id` - Delete post (owner or admin)

- `GET /likes?userId=X` - Get user's likes
- `POST /likes` - Like a post
- `DELETE /likes/:id` - Unlike a post

- `GET /bookmarks?userId=X` - Get user's bookmarks
- `POST /bookmarks` - Bookmark a post
- `DELETE /bookmarks/:id` - Remove bookmark

- `GET /flags` - Get all flags (admin)
- `POST /flags` - Report a post
- `PATCH /flags/:id` - Update flag status (admin)

## Authorization Rules

- **users**: Private (600) - Only owner can read/write
- **posts**: Read all, write owner (644)
- **likes/bookmarks/flags**: Authenticated users (644)
- **Admins** can update/delete any post
