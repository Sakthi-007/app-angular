import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { LikeService } from '../../../services/like.service';
import { PostService } from '../../../services/post-http.service';
import { AuthService } from '../../../core/services/auth.service';
import { PostWithCounts } from '../../../models/app.models';
import { RelativeTimePipe } from '../../../shared/pipes/relative-time.pipe';
import { UiCardComponent } from '../../../shared/ui-card/ui-card.component';
import { UiTagComponent } from '../../../shared/ui-tag/ui-tag.component';
import { forkJoin, switchMap } from 'rxjs';

@Component({
  selector: 'app-liked-page',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    RelativeTimePipe,
    UiCardComponent,
    UiTagComponent
  ],
  templateUrl: './liked-page.component.html',
  styleUrl: './liked-page.component.css'
})
export class LikedPageComponent implements OnInit {
  private likeService = inject(LikeService);
  private postService = inject(PostService);
  private authService = inject(AuthService);
  private router = inject(Router);

  currentUser = this.authService.getCurrentUser();
  likedPosts: PostWithCounts[] = [];
  isLoading = true;
  error = '';

  ngOnInit(): void {
    if (!this.currentUser) {
      this.router.navigate(['/auth/login']);
      return;
    }

    this.loadLikedPosts();
  }

  loadLikedPosts(): void {
    this.isLoading = true;
    this.error = '';

    this.likeService.getLikesByUser(this.currentUser!.id).pipe(
      switchMap(likes => {
        if (likes.length === 0) {
          this.likedPosts = [];
          this.isLoading = false;
          return [];
        }

        const postIds = likes.map(like => like.postId);
        
        // Fetch all posts
        return forkJoin(
          postIds.map(id => 
            forkJoin({
              post: this.postService.getPostById(id),
              likeCount: this.likeService.getLikeCount(id),
              bookmarkCount: this.likeService.getLikeCount(id), // Should be bookmark service
              flagCount: this.likeService.getLikeCount(id) // Should be flag service
            })
          )
        );
      })
    ).subscribe({
      next: (results: any[]) => {
        this.likedPosts = results.map(r => ({
          ...r.post,
          likeCount: r.likeCount,
          bookmarkCount: r.bookmarkCount,
          flagCount: r.flagCount
        }));
        this.isLoading = false;
      },
      error: () => {
        this.error = 'Failed to load liked memes';
        this.isLoading = false;
      }
    });
  }

  viewPost(postId: string): void {
    this.router.navigate(['/post', postId]);
  }

  goBack(): void {
    this.router.navigate(['/me/profile']);
  }
}
