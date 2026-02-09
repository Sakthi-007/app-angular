import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { User } from '../../models/app.models';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <nav class="navbar">
      <div class="navbar-container">
        <a routerLink="/feed" class="navbar-brand">
          🎭 HashedIn Memes
        </a>

        <div class="navbar-menu" *ngIf="currentUser">
          <a routerLink="/feed" routerLinkActive="active" class="nav-link">
            📰 Feed
          </a>
          <a routerLink="/compose" class="nav-link compose-btn">
            ✏️ Compose
          </a>
          <a routerLink="/me/profile" routerLinkActive="active" class="nav-link">
            👤 Profile
          </a>
          <a 
            *ngIf="currentUser.role === 'admin'" 
            routerLink="/admin/moderation" 
            routerLinkActive="active" 
            class="nav-link admin-link">
            🛡️ Admin
          </a>
          <button (click)="logout()" class="nav-link logout-btn">
            🚪 Logout
          </button>
        </div>

        <div class="navbar-menu" *ngIf="!currentUser">
          <a routerLink="/auth/login" class="nav-link">Login</a>
          <a routerLink="/auth/register" class="nav-link">Register</a>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      position: sticky;
      top: 0;
      z-index: 100;
    }

    .navbar-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      height: 60px;
    }

    .navbar-brand {
      font-size: 20px;
      font-weight: bold;
      text-decoration: none;
      color: white;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .navbar-menu {
      display: flex;
      gap: 8px;
      align-items: center;
    }

    .nav-link {
      padding: 8px 16px;
      text-decoration: none;
      color: white;
      border-radius: 6px;
      transition: all 0.2s;
      background: none;
      border: none;
      cursor: pointer;
      font-size: 14px;
      white-space: nowrap;
    }

    .nav-link:hover {
      background: rgba(255, 255, 255, 0.1);
    }

    .nav-link.active {
      background: rgba(255, 255, 255, 0.2);
      font-weight: 600;
    }

    .compose-btn {
      background: rgba(255, 255, 255, 0.2);
      font-weight: 600;
    }

    .compose-btn:hover {
      background: rgba(255, 255, 255, 0.3);
    }

    .admin-link {
      background: rgba(255, 215, 0, 0.3);
    }

    .admin-link:hover {
      background: rgba(255, 215, 0, 0.4);
    }

    .logout-btn {
      background: rgba(220, 38, 38, 0.2);
    }

    .logout-btn:hover {
      background: rgba(220, 38, 38, 0.3);
    }

    @media (max-width: 768px) {
      .navbar-container {
        padding: 0 12px;
      }

      .navbar-brand {
        font-size: 16px;
      }

      .nav-link {
        padding: 6px 12px;
        font-size: 12px;
      }

      .navbar-menu {
        gap: 4px;
      }
    }
  `]
})
export class NavbarComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  
  get currentUser(): User | null {
    return this.authService.getCurrentUser();
  }

  logout(): void {
    if (confirm('Are you sure you want to logout?')) {
      this.authService.logout();
    }
  }
}
