const jsonServer = require('json-server');
const auth = require('json-server-auth');
const cors = require('cors');
const path = require('path');

const app = jsonServer.create();
const router = jsonServer.router(path.join(__dirname, 'db.json'));
const middlewares = jsonServer.defaults();

// CORS configuration
app.use(cors({
  origin: 'http://localhost:4200',
  credentials: true
}));

app.use(middlewares);
app.use(jsonServer.bodyParser);

// Bind the router db to the app
app.db = router.db;

// Custom routes and rules for json-server-auth
const rules = auth.rewriter({
  // Users - private to owner
  users: 600,
  // Posts - readable by all, writable by owner
  posts: 644,
  // Likes - authenticated users
  likes: 644,
  // Bookmarks - authenticated users
  bookmarks: 644,
  // Flags - authenticated users
  flags: 644
});

// Apply auth middleware
app.use(rules);
app.use(auth);

// Custom middleware for admin operations
app.use((req, res, next) => {
  // Allow admins to update/delete any post
  if (req.path.includes('/posts/') && (req.method === 'PATCH' || req.method === 'PUT' || req.method === 'DELETE')) {
    const authHeader = req.headers.authorization;
    if (authHeader) {
      try {
        const token = authHeader.split(' ')[1];
        const decoded = require('jsonwebtoken').decode(token);
        if (decoded && decoded.role === 'admin') {
          // Admin can proceed
          return next();
        }
      } catch (e) {
        // Invalid token, continue with normal auth
      }
    }
  }
  next();
});

// Use the router
app.use(router);

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`🚀 JSON Server with Auth is running on http://localhost:${PORT}`);
  console.log(`📊 Resources available:`);
  console.log(`   - POST   /register (email, password, name, team)`);
  console.log(`   - POST   /login (email, password)`);
  console.log(`   - GET    /users (private)`);
  console.log(`   - GET    /posts`);
  console.log(`   - GET    /likes`);
  console.log(`   - GET    /bookmarks`);
  console.log(`   - GET    /flags`);
});
