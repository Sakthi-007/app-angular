import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { canDeactivateGuard } from './core/guards/can-deactivate.guard';

export const routes: Routes = [
  // Default redirect
  {
    path: '',
    redirectTo: '/feed',
    pathMatch: 'full'
  },

  // Auth routes (lazy loaded)
  {
    path: 'auth',
    loadChildren: () => import('./features/auth/auth.routes').then(m => m.AUTH_ROUTES)
  },

  // Feed routes (lazy loaded)
  {
    path: 'feed',
    loadChildren: () => import('./features/feed/feed.routes').then(m => m.FEED_ROUTES),
    canActivate: [authGuard]
  },

  // Post detail
  {
    path: 'post/:id',
    loadComponent: () => import('./features/post/post-detail-page/post-detail-page.component')
      .then(m => m.PostDetailPageComponent),
    canActivate: [authGuard]
  },

  // Compose (create new post)
  {
    path: 'compose',
    loadComponent: () => import('./features/compose/compose-page/compose-page.component')
      .then(m => m.ComposePageComponent),
    canActivate: [authGuard],
    canDeactivate: [canDeactivateGuard]
  },

  // Edit post
  {
    path: 'edit/:id',
    loadComponent: () => import('./features/edit/edit-page/edit-page.component')
      .then(m => m.EditPageComponent),
    canActivate: [authGuard],
    canDeactivate: [canDeactivateGuard]
  },

  // Profile routes (lazy loaded)
  {
    path: 'me',
    loadChildren: () => import('./features/profile/profile.routes').then(m => m.PROFILE_ROUTES),
    canActivate: [authGuard]
  },

  // Admin routes (lazy loaded)
  {
    path: 'admin',
    loadChildren: () => import('./features/admin/admin.routes').then(m => m.ADMIN_ROUTES),
    canActivate: [authGuard, roleGuard],
    data: { role: 'admin' }
  },

  // Fallback route
  {
    path: '**',
    redirectTo: '/feed'
  }
];

