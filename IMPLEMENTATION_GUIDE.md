# HashedIn Meme App - Day 2 Implementation Guide

## 🎯 Implementation Status

### ✅ Completed
1. **Backend Setup** - JSON Server with authentication
2. **Data Models** - Updated for HTTP-based architecture
3. **Authentication System** - AuthService, interceptors, login/register components
4. **Route Guards** - AuthGuard, RoleGuard, CanDeactivateGuard
5. **HTTP Services** - Post, Like, Bookmark, Flag services
6. **Routing Structure** - Configured lazy loading and route protection
7. **Auth UI** - Login and Register pages with reactive forms

### 🚧 Remaining Work
1. **Feed Components** - Feed page with filters and query params
2. **Post Detail Page** - Standalone post view
3. **Compose Page** - Create new post with CanDeactivate guard
4. **Edit Page** - Edit existing post with CanDeactivate guard
5. **Profile Pages** - User profile, liked posts, saved posts
6. **Admin Moderation** - Flag management and soft-delete features
7. **Shared Components** - Update UI components for new architecture
8. **Pipes** - Relative time formatter
9. **Testing** - Unit and integration tests

---

## 🚀 Getting Started

### 1. Install Backend Dependencies
```bash
cd server
npm install
npm start
```

The server will run on `http://localhost:3000`

### 2. Install Angular Dependencies
```bash
# From project root
npm install
```

### 3. Start Angular Dev Server
```bash
ng serve
```

The app will run on `http://localhost:4200`

---

## 📁 Project Structure

```
src/app/
├── core/
│   ├── guards/
│   │   ├── auth.guard.ts ✅
│   │   ├── role.guard.ts ✅
│   │   └── can-deactivate.guard.ts ✅
│   ├── interceptors/
│   │   ├── auth.interceptor.ts ✅
│   │   └── error.interceptor.ts ✅
│   └── services/
│       └── auth.service.ts ✅
│
├── features/
│   ├── auth/ ✅
│   │   ├── login/
│   │   ├── register/
│   │   └── auth.routes.ts
│   ├── feed/ 🚧 (needs implementation)
│   ├── post/ 🚧
│   ├── compose/ 🚧
│   ├── edit/ 🚧
│   ├── profile/ 🚧
│   └── admin/ 🚧
│
├── services/
│   ├── post-http.service.ts ✅
│   ├── like.service.ts ✅
│   ├── bookmark.service.ts ✅
│   ├── flag.service.ts ✅
│   └── draft.service.ts (existing - keep as is)
│
├── shared/ (UI components - need updates)
├── models/ ✅
└── app.routes.ts ✅
```

---

## 🔑 Key Implementation Notes

### Authentication Flow
1. User logs in → JWT token stored in localStorage
2. Token automatically added to requests via `authInterceptor`
3. 401 errors caught by `errorInterceptor` → redirect to login
4. Guards protect routes based on authentication/role

### Route Protection
- **authGuard**: Requires authenticated user
- **roleGuard**: Requires specific role (e.g., admin)
- **canDeactivateGuard**: Confirms before leaving page with unsaved changes

### Data Flow
- All CRUD operations use HTTP services
- Likes/Bookmarks/Flags are separate entities (not arrays in Post)
- Drafts remain in localStorage (client-side only)
- Soft delete uses `deleted` flag on Post

### Query Parameters (Feed)
Required support: `?q=search&team=X&tags=X&mood=X&saved=true&liked=true&sort=newest`

---

## 📝 Next Steps to Complete

### 1. Create Feed Feature
```bash
# In src/app/features/feed/
- feed.routes.ts
- feed-page/
  - feed-page.component.ts (uses query params)
  - feed-page.component.html
  - feed-page.component.css
```

**Key Requirements:**
- Read query params from ActivatedRoute
- Pass filters to PostService.getAllPosts()
- Show loading state
- Display posts in cards (clickable → navigate to /post/:id)
- Filter controls (search, team, mood, tags, saved, liked, sort)

### 2. Create Post Detail Feature
```bash
# In src/app/features/post/
- post-detail-page/
  - post-detail-page.component.ts (reads :id param)
```

**Key Requirements:**
- Fetch post by ID from route param
- Show like/bookmark buttons
- Show edit/delete buttons (if owner)
- Show report button
- Spoiler support (`||text||`)
- Admin can soft-delete/restore

### 3. Create Compose Feature
```bash
# In src/app/features/compose/
- compose-page/
  - compose-page.component.ts (implements CanComponentDeactivate)
```

**Key Requirements:**
- Reactive form (title, body, tags, mood)
- Draft key: `draft:<userId>:new`
- Auto-save every 3 seconds
- CanDeactivate guard if form dirty
- POST to /posts on submit
- Clear draft on success

### 4. Create Edit Feature
```bash
# In src/app/features/edit/
- edit-page/
  - edit-page.component.ts (implements CanComponentDeactivate)
```

**Key Requirements:**
- Pre-fill form by fetching post with :id param
- Only owner or admin can access
- Draft key: `draft:<userId>:post:<postId>`
- PATCH to /posts/:id on submit
- CanDeactivate guard if form dirty

### 5. Create Profile Feature
```bash
# In src/app/features/profile/
- profile.routes.ts
- profile-page/
- liked-posts-page/
- saved-posts-page/
```

**Key Requirements:**
- Show current user info
- List liked posts (fetch from LikeService)
- List bookmarked posts (fetch from BookmarkService)
- Navigate to /post/:id on click

### 6. Create Admin Feature
```bash
# In src/app/features/admin/
- admin.routes.ts
- moderation-page/
```

**Key Requirements:**
- List open flags (FlagService.getAllFlags({status: 'open'}))
- Show post details for each flag
- Close flag button
- Soft-delete/restore any post
- Admin guard on routes

### 7. Create Shared Pipes
```bash
# In src/app/shared/pipes/
- relative-time.pipe.ts (pure pipe)
```

### 8. Update Existing Components
The old components (feed, post-composer, post-detail) need refactoring:
- Remove from `components/` folder
- Logic is now in feature pages
- Can extract presentational parts to `shared/`

---

## 🎨 UI Component Updates Needed

The existing UI components work but need:
1. **UiButtonComponent** - Already good
2. **UiCardComponent** - Fix class binding syntax
3. **UiTagComponent** - Already good
4. **UiInputComponent** - Already good
5. **UiModelComponent** - May not be needed (using router now)
6. **UiSelectComponent** - Already good

---

## 🧪 Testing Strategy

### Backend Testing
```bash
# Test endpoints with curl orPostman
curl http://localhost:3000/posts
curl -X POST http://localhost:3000/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john.doe@hashedin.com","password":"password123"}'
```

### Angular Testing
```bash
ng test
```

**Priority Tests:**
1. AuthService login/logout
2. Guards (auth, role, canDeactivate)
3. HTTP services
4. Form validation
5. Route navigation

---

## 🐛 Troubleshooting

### CORS Issues
- Ensure server is running on port 3000
- Check CORS configuration in server.js
- Angular proxy can be configured if needed

### Token Issues
- Check localStorage for `auth_token`
- Verify token is being sent in Authorization header
- Check token expiration

### Route Issues
- Ensure guards are properly configured
- Check for circular dependencies
- Verify lazy loading imports

---

## 📚 Resources

- [Angular Router](https://angular.dev/guide/routing)
- [Angular Forms](https://angular.dev/guide/forms)
- [json-server-auth](https://github.com/jeremyben/json-server-auth)
- [Angular HTTP](https://angular.dev/guide/http)
- [Angular Guards](https://angular.dev/guide/router#preventing-unauthorized-access)

---

## 🎯 Success Criteria

✅ Users can register and login
✅ JWT authentication works
✅ Protected routes require authentication
✅ Admin routes require admin role
✅ Posts can be created, edited, deleted (with proper authorization)
✅ Likes and bookmarks work
✅ Flags can be created and managed
✅ Query params filter feed
✅ Forms have validation and error handling
✅ Drafts auto-save and prevent data loss
✅ No memory leaks (unsubscribe from observables)
✅ Lazy loading works
✅ SSR compatible

---

## 💡 Pro Tips

1. **Use AsyncPipe** in templates to auto-unsubscribe
2. **Extract logic** to services for reusability
3. **Use readonly** for service properties
4. **Type everything** - no `any`
5. **Component communication** via services, not @Input/@Output chains
6. **Keep components small** - single responsibility
7. **Use OnPush** change detection for performance
8. **Handle loading and error states** in all HTTP calls
9. **Add accessibility** attributes (ARIA)
10. **Test as you build** - don't leave testing for the end

---

Good luck! 🚀
