import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { BookmarkService } from '../../../services/bookmark.service';
import { PostService } from '../../../services/post-http.service';
import { AuthService } from '../../../core/services/auth.service';
import { PostWithCounts } from '../../../models/app.models';
import { RelativeTimePipe } from '../../../shared/pipes/relative-time.pipe';
import { UiCardComponent } from '../../../shared/ui-card/ui-card.component';
import { UiTagComponent } from '../../../shared/ui-tag/ui-tag.component';
import { forkJoin, switchMap } from 'rxjs';

@Component({
  selector: 'app-saved-page',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    RelativeTimePipe,
    UiCardComponent,
    UiTagComponent
  ],
  templateUrl: './saved-page.component.html',
  styleUrl: './saved-page.component.css'
})
export class SavedPageComponent implements OnInit {
  private bookmarkService = inject(BookmarkService);
  private postService = inject(PostService);
  private authService = inject(AuthService);
  private router = inject(Router);

  currentUser = this.authService.getCurrentUser();
  savedPosts: PostWithCounts[] = [];
  isLoading = true;
  error = '';

  ngOnInit(): void {
    if (!this.currentUser) {
      this.router.navigate(['/auth/login']);
      return;
    }

    this.loadSavedPosts();
  }

  loadSavedPosts(): void {
    this.isLoading = true;
    this.error = '';

    this.bookmarkService.getBookmarksByUser(this.currentUser!.id).pipe(
      switchMap(bookmarks => {
        if (bookmarks.length === 0) {
          this.savedPosts = [];
          this.isLoading = false;
          return [];
        }

        const postIds = bookmarks.map(bookmark => bookmark.postId);
        
        // Fetch all posts
        return forkJoin(
          postIds.map(id => 
            forkJoin({
              post: this.postService.getPostById(id),
              likeCount: this.bookmarkService.getBookmarkCount(id),
              bookmarkCount: this.bookmarkService.getBookmarkCount(id),
              flagCount: this.bookmarkService.getBookmarkCount(id)
            })
          )
        );
      })
    ).subscribe({
      next: (results: any[]) => {
        this.savedPosts = results.map(r => ({
          ...r.post,
          likeCount: r.likeCount,
          bookmarkCount: r.bookmarkCount,
          flagCount: r.flagCount
        }));
        this.isLoading = false;
      },
      error: () => {
        this.error = 'Failed to load saved memes';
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
