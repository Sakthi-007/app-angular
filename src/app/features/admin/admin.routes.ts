import { Routes } from '@angular/router';

export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    redirectTo: 'moderation',
    pathMatch: 'full'
  },
  {
    path: 'moderation',
    loadComponent: () => import('./moderation-page/moderation-page.component').then(m => m.ModerationPageComponent)
  }
];
