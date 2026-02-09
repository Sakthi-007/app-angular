import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FlagService } from '../../../services/flag.service';
import { PostService } from '../../../services/post-http.service';
import { AuthService } from '../../../core/services/auth.service';
import { Flag, Post } from '../../../models/app.models';
import { RelativeTimePipe } from '../../../shared/pipes/relative-time.pipe';
import { UiButtonComponent } from '../../../shared/ui-button/ui-button.component';
import { UiCardComponent } from '../../../shared/ui-card/ui-card.component';
import { forkJoin, switchMap, map } from 'rxjs';

interface FlagWithPost {
  flag: Flag;
  post: Post;
}

@Component({
  selector: 'app-moderation-page',
  standalone: true,
  imports: [
    CommonModule,
    RelativeTimePipe,
    UiButtonComponent,
    UiCardComponent
  ],
  templateUrl: './moderation-page.component.html',
  styleUrl: './moderation-page.component.css'
})
export class ModerationPageComponent implements OnInit {
  private flagService = inject(FlagService);
  private postService = inject(PostService);
  private authService = inject(AuthService);
  private router = inject(Router);

  currentUser = this.authService.getCurrentUser();
  flagsWithPosts: FlagWithPost[] = [];
  isLoading = true;
  error = '';
  filterStatus: 'open' | 'closed' | 'all' = 'open';

  ngOnInit(): void {
    if (!this.currentUser || this.currentUser.role !== 'admin') {
      this.router.navigate(['/feed']);
      return;
    }

    this.loadFlags();
  }

  loadFlags(): void {
    this.isLoading = true;
    this.error = '';

    const filters: any = {};
    if (this.filterStatus !== 'all') {
      filters.status = this.filterStatus;
    }

    this.flagService.getAllFlags(filters).subscribe({
      next: (flags) => {
        if (flags.length === 0) {
          this.flagsWithPosts = [];
          this.isLoading = false;
          return;
        }

        // Fetch posts for each flag
        forkJoin(
          flags.map(flag => 
            this.postService.getPostById(flag.postId).pipe(
              map((post: Post) => ({ flag, post }))
            )
          )
        ).subscribe({
          next: (results: FlagWithPost[]) => {
            this.flagsWithPosts = results;
            this.isLoading = false;
          },
          error: () => {
            this.error = 'Failed to load post details';
            this.isLoading = false;
          }
        });
      },
      error: () => {
        this.error = 'Failed to load flags';
        this.isLoading = false;
      }
    });
  }

  changeFilter(status: 'open' | 'closed' | 'all'): void {
    this.filterStatus = status;
    this.loadFlags();
  }

  viewPost(postId: string): void {
    window.open(`/post/${postId}`, '_blank');
  }

  closeFlag(flagId: string): void {
    if (!confirm('Mark this flag as closed (without deleting the post)?')) return;

    this.flagService.closeFlag(flagId).subscribe({
      next: () => {
        this.loadFlags();
      },
      error: () => {
        alert('Failed to close flag');
      }
    });
  }

  deletePost(flagId: string, postId: string): void {
    if (!confirm('Are you sure you want to delete this post? This action soft-deletes the post.')) return;

    this.postService.softDeletePost(postId).subscribe({
      next: () => {
        // Also close the flag
        this.flagService.closeFlag(flagId).subscribe({
          next: () => {
            alert('Post deleted and flag closed');
            this.loadFlags();
          }
        });
      },
      error: () => {
        alert('Failed to delete post');
      }
    });
  }

  restorePost(postId: string): void {
    if (!confirm('Restore this deleted post?')) return;

    this.postService.restorePost(postId).subscribe({
      next: () => {
        alert('Post restored successfully');
        this.loadFlags();
      },
      error: () => {
        alert('Failed to restore post');
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/me/profile']);
  }
}
