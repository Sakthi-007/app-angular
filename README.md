# HashedIn Meme App - Assignment Day 2

## 🎉 What's Been Implemented

This project has been transformed from a localStorage-based app to a full-featured authenticated application with:

### ✅ Completed Features

1. **Backend**
   - JSON Server with jwt-auth
   - 10 seed posts, 3 users (2 regular, 1 admin)
   - RESTful API endpoints
   - Authorization rules

2. **Authentication System**
   - JWT token-based auth
   - Login & Register pages with reactive forms
   - Password validation
   - Auth interceptor (auto-adds token)
   - Error interceptor (handles 401/403)

3. **Route Guards**
   - AuthGuard (requires login)
   - RoleGuard (admin-only routes)
   - CanDeactivateGuard (unsaved changes warning)

4. **HTTP Services**
   - PostService (CRUD with filters)
   - LikeService (separate entity)
   - BookmarkService (separate entity)
   - FlagService (reporting system)

5. **Routing Architecture**
   - Lazy loading for all feature modules
   - Query parameter support for filters
   - Protected routes

6. **Feed Page** ⭐
   - Displays all posts
   - Search, filter by team/mood/tags
   - Sort newest/oldest
   - Saved-only and liked-only filters
   - Query params for deep linking
   - Navigation to post details

7. **Shared Components**
   - RelativeTimePipe (pure pipe)
   - UI components (button, card, tag, input)

---

## 🚧 Remaining Components to Implement

You'll need to create these components following the patterns established:

### 1. Post Detail Page (`/post/:id`)
- Fetch post by ID from route param
- Show full content with spoiler support
- Like/bookmark buttons
- Edit/delete (if owner)
- Report button
- Use LikeService and BookmarkService

### 2. Compose Page (`/compose`)
- Reactive form (title, body, tags, mood)
- Implements `CanComponentDeactivate`
- Auto-save draft every 3 seconds
- Draft key: `draft:<userId>:new`
- POST to /posts on submit

### 3. Edit Page (`/edit/:id`)
- Pre-fill form by fetching post
- Check ownership/admin
- Implements `CanComponentDeactivate`
- Draft key: `draft:<userId>:post:<postId>`
- PATCH to /posts/:id on submit

### 4. Profile Pages (`/me/*`)
- `/me/profile` - Show user info
- `/me/liked` - List liked posts
- `/me/saved` - List bookmarked posts

### 5. Admin Moderation Page (`/admin/moderation`)
- List open flags
- Show post details for each flag
- Close flag button
- Soft-delete/restore posts

---

## 🚀 Quick Start

### Option 1: Automated (Recommended)
**Windows:**
```bash
start.bat
```

**Mac/Linux:**
```bash
chmod +x start.sh
./start.sh
```

### Option 2: Manual

**Terminal 1 - Backend:**
```bash
cd server
npm install
npm start
```

**Terminal 2 - Frontend:**
```bash
npm install
ng serve
```

---

## 🔐 Test Credentials

**Regular User:**
- Email: `john.doe@hashedin.com`
- Password: `password123`

**Admin User:**
- Email: `admin@hashedin.com`
- Password: `password123`

---

## 📖 Documentation

See [IMPLEMENTATION_GUIDE.md](./IMPLEMENTATION_GUIDE.md) for:
- Detailed architecture
- Implementation patterns
- Component templates
- Best practices
- Troubleshooting

---

## 🏗️ Project Structure

```
src/app/
├── core/                  ✅ Complete
│   ├── guards/           (auth, role, canDeactivate)
│   ├── interceptors/     (auth, error)
│   └── services/         (auth.service)
│
├── features/
│   ├── auth/             ✅ Complete (login, register)
│   ├── feed/             ✅ Complete (feed page)
│   ├── post/             🚧 TODO (detail page)
│   ├── compose/          🚧 TODO (create post)
│   ├── edit/             🚧 TODO (edit post)
│   ├── profile/          🚧 TODO (profile pages)
│   └── admin/            🚧 TODO (moderation)
│
├── services/             ✅ Complete
│   ├── post-http.service.ts
│   ├── like.service.ts
│   ├── bookmark.service.ts
│   ├── flag.service.ts
│   └── draft.service.ts
│
├── shared/               ✅ Complete
│   ├── pipes/           (relativeTime)
│   └── ui-*/            (button, card, tag, etc.)
│
└── models/               ✅ Complete
```

---

## 💡 Key Patterns to Follow

1. **Component Structure:**
   ```typescript
   @Component({
     standalone: true,
     imports: [CommonModule, ...],
     // ...
   })
   export class YourComponent {
     private service = inject(YourService);
     // ...
   }
   ```

2. **Loading Data:**
   ```typescript
   ngOnInit() {
     this.route.params.subscribe(params => {
       const id = params['id'];
       this.service.getData(id).subscribe({
         next: data => this.data = data,
         error: err => this.error = err.message
       });
     });
   }
   ```

3. **CanDeactivate Implementation:**
   ```typescript
   export class ComposeComponent implements CanComponentDeactivate {
     canDeactivate(): boolean {
       if (this.form.dirty) {
         return confirm('You have unsaved changes. Discard?');
       }
       return true;
     }
   }
   ```

---

## 🐛 Troubleshooting

**CORS errors?**
- Ensure backend is running on port 3000
- Check server.js CORS config

**401 errors?**
- Login first at `/auth/login`
- Check token in localStorage

**Routes not working?**
- Check that guards are imported correctly
- Verify lazy loading syntax

**Can't see posts?**
- Check backend is running
- Verify POST /login returns token
- Check Network tab in DevTools

---

## 📚 Technologies Used

- Angular 19.2
- TypeScript 5.7
- RxJS 7.8
- json-server 0.17.4
- json-server-auth 2.1.0
- Express 4.18

---

## 🎯 Next Steps

1. Complete remaining components (follow patterns in feed-page)
2. Add unit tests for services and components
3. Implement spoiler reveal logic in post detail
4. Add loading skeletons for better UX
5. Add toast notifications for feedback

For detailed guidance, see **[IMPLEMENTATION_GUIDE.md](./IMPLEMENTATION_GUIDE.md)**

---

**Good luck! You've got a solid foundation to build on.** 🎉
