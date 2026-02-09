import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PostService } from '../../../services/post-http.service';
import { LikeService } from '../../../services/like.service';
import { BookmarkService } from '../../../services/bookmark.service';
import { AuthService } from '../../../core/services/auth.service';
import { Post, Mood } from '../../../models/app.models';
import { RelativeTimePipe } from '../../../shared/pipes/relative-time.pipe';
import { UiButtonComponent } from '../../../shared/ui-button/ui-button.component';
import { UiCardComponent } from '../../../shared/ui-card/ui-card.component';
import { UiTagComponent } from '../../../shared/ui-tag/ui-tag.component';

@Component({
  selector: 'app-feed-page',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    RelativeTimePipe,
    UiButtonComponent,
    UiCardComponent,
    UiTagComponent
  ],
  templateUrl: './feed-page.component.html',
  styleUrl: './feed-page.component.css'
})
export class FeedPageComponent implements OnInit {
  private postService = inject(PostService);
  private likeService = inject(LikeService);
  private bookmarkService = inject(BookmarkService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  posts: Post[] = [];
  isLoading = true;
  error = '';
  currentUser = this.authService.getCurrentUser();
  isAdmin = this.authService.isAdmin();

  // Filter state
  searchQuery = '';
  selectedTeam = '';
  selectedMood = '';
  selectedTags: string[] = [];
  showSavedOnly = false;
  showLikedOnly = false;
  sortBy: 'newest' | 'oldest' = 'newest';

  teams = ['Engineering', 'Design', 'Product', 'Marketing', 'Management', 'HR', 'Sales'];
  moods: Mood[] = ['funny', 'sarcastic', 'wholesome', 'chaotic', 'relatable'];

  ngOnInit(): void {
    // Read query params
    this.route.queryParams.subscribe(params => {
      this.searchQuery = params['q'] || '';
      this.selectedTeam = params['team'] || '';
      this.selectedMood = params['mood'] || '';
      this.selectedTags = params['tags'] ? params['tags'].split(',') : [];
      this.showSavedOnly = params['saved'] === 'true';
      this.showLikedOnly = params['liked'] === 'true';
      this.sortBy = params['sort'] || 'newest';

      this.loadPosts();
    });
  }

  loadPosts(): void {
    this.isLoading = true;
    this.error = '';

    const filters = {
      q: this.searchQuery || undefined,
      team: this.selectedTeam || undefined,
      mood: this.selectedMood as Mood || undefined,
      tags: this.selectedTags.length > 0 ? this.selectedTags.join(',') : undefined,
      sort: this.sortBy,
      showDeleted: this.isAdmin
    };

    this.postService.getAllPosts(filters).subscribe({
      next: (posts) => {
        this.posts = posts;
        this.isLoading = false;
      },
      error: (err) => {
        this.error = 'Failed to load posts';
        this.isLoading = false;
      }
    });
  }

  updateFilters(): void {
    // Update query params
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        q: this.searchQuery || null,
        team: this.selectedTeam || null,
        mood: this.selectedMood || null,
        tags: this.selectedTags.length > 0 ? this.selectedTags.join(',') : null,
        saved: this.showSavedOnly || null,
        liked: this.showLikedOnly || null,
        sort: this.sortBy
      },
      queryParamsHandling: 'merge'
    });
  }

  openPost(postId: string): void {
    this.router.navigate(['/post', postId]);
  }

  createPost(): void {
    this.router.navigate(['/compose']);
  }

  logout(): void {
    this.authService.logout();
  }

  getPreview(body: string): string {
    const maxLength = 150;
    if (body.length <= maxLength) return body;
    return body.substring(0, maxLength) + '...';
  }
}
