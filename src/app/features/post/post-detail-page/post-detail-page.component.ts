import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { PostService } from '../../../services/post-http.service';
import { LikeService } from '../../../services/like.service';
import { BookmarkService } from '../../../services/bookmark.service';
import { FlagService } from '../../../services/flag.service';
import { AuthService } from '../../../core/services/auth.service';
import { Post, User } from '../../../models/app.models';
import { RelativeTimePipe } from '../../../shared/pipes/relative-time.pipe';
import { UiButtonComponent } from '../../../shared/ui-button/ui-button.component';
import { UiTagComponent } from '../../../shared/ui-tag/ui-tag.component';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';

interface SpoilerSegment {
  text: string;
  isSpoiler: boolean;
  isRevealed: boolean;
}

@Component({
  selector: 'app-post-detail-page',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RelativeTimePipe,
    UiButtonComponent,
    UiTagComponent
  ],
  templateUrl: './post-detail-page.component.html',
  styleUrl: './post-detail-page.component.css'
})
export class PostDetailPageComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private postService = inject(PostService);
  private likeService = inject(LikeService);
  private bookmarkService = inject(BookmarkService);
  private flagService = inject(FlagService);
  private authService = inject(AuthService);

  post: Post | null = null;
  currentUser: User | null = this.authService.getCurrentUser();
  isLoading = true;
  error = '';

  segments: SpoilerSegment[] = [];
  allSpoilersRevealed = false;
  
  isLiked = false;
  isBookmarked = false;
  likeCount = 0;
  bookmarkCount = 0;
  flagCount = 0;

  showFlagDialog = false;
  flagReason = '';

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      const id = params['id'];
      this.loadPost(id);
    });
  }

  loadPost(id: string): void {
    this.isLoading = true;
    this.error = '';

    forkJoin({
      post: this.postService.getPostById(id),
      likeCount: this.likeService.getLikeCount(id),
      bookmarkCount: this.bookmarkService.getBookmarkCount(id),
      flagCount: this.flagService.getFlagCount(id),
      isLiked: this.currentUser ? this.likeService.isLikedByCurrentUser(id) : Promise.resolve(false),
      isBookmarked: this.currentUser ? this.bookmarkService.isBookmarkedByCurrentUser(id) : Promise.resolve(false)
    }).subscribe({
      next: (result) => {
        this.post = result.post;
        this.likeCount = result.likeCount;
        this.bookmarkCount = result.bookmarkCount;
        this.flagCount = result.flagCount;
        this.isLiked = result.isLiked as boolean;
        this.isBookmarked = result.isBookmarked as boolean;
        this.parseSpoilers();
        this.isLoading = false;
      },
      error: (err) => {
        this.error = 'Failed to load post';
        this.isLoading = false;
      }
    });
  }

  parseSpoilers(): void {
    if (!this.post) return;
    
    const text = this.post.body;
    const spoilerRegex = /\|\|(.+?)\|\|/g;
    let lastIndex = 0;
    const segments: SpoilerSegment[] = [];
    let match;

    while ((match = spoilerRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        segments.push({
          text: text.substring(lastIndex, match.index),
          isSpoiler: false,
          isRevealed: false
        });
      }

      segments.push({
        text: match[1],
        isSpoiler: true,
        isRevealed: false
      });

      lastIndex = match.index + match[0].length;
    }

    if (lastIndex < text.length) {
      segments.push({
        text: text.substring(lastIndex),
        isSpoiler: false,
        isRevealed: false
      });
    }

    this.segments = segments.length > 0 ? segments : [
      { text: text, isSpoiler: false, isRevealed: false }
    ];
  }

  get hasSpoilers(): boolean {
    return this.segments.some(s => s.isSpoiler);
  }

  toggleSpoiler(index: number): void {
    this.segments[index].isRevealed = !this.segments[index].isRevealed;
  }

  expandAllSpoilers(): void {
    this.segments.forEach(s => {
      if (s.isSpoiler) s.isRevealed = true;
    });
    this.allSpoilersRevealed = true;
  }

  collapseAllSpoilers(): void {
    this.segments.forEach(s => {
      if (s.isSpoiler) s.isRevealed = false;
    });
    this.allSpoilersRevealed = false;
  }

  toggleLike(): void {
    if (!this.currentUser || !this.post) return;

    this.likeService.toggleLike(this.post.id).subscribe({
      next: (action) => {
        this.isLiked = action === 'liked';
        this.likeCount += action === 'liked' ? 1 : -1;
      }
    });
  }

  toggleBookmark(): void {
    if (!this.currentUser || !this.post) return;

    this.bookmarkService.toggleBookmark(this.post.id).subscribe({
      next: (action) => {
        this.isBookmarked = action === 'bookmarked';
        this.bookmarkCount += action === 'bookmarked' ? 1 : -1;
      }
    });
  }

  editPost(): void {
    if (this.post) {
      this.router.navigate(['/edit', this.post.id]);
    }
  }

  deletePost(): void {
    if (!this.post || !confirm('Are you sure you want to delete this meme?')) return;

    this.postService.softDeletePost(this.post.id).subscribe({
      next: () => {
        this.router.navigate(['/feed']);
      },
      error: () => {
        alert('Failed to delete post');
      }
    });
  }

  openFlagDialog(): void {
    this.showFlagDialog = true;
  }

  submitFlag(): void {
    if (!this.currentUser || !this.post || !this.flagReason.trim()) return;

    this.flagService.flagPost(this.post.id, this.flagReason).subscribe({
      next: () => {
        this.showFlagDialog = false;
        this.flagReason = '';
        this.flagCount++;
        alert('Post reported successfully');
      },
      error: () => {
        alert('Failed to report post');
      }
    });
  }

  cancelFlag(): void {
    this.showFlagDialog = false;
    this.flagReason = '';
  }

  copyLink(): void {
    const link = `${window.location.origin}/post/${this.post?.id}`;
    navigator.clipboard.writeText(link).then(() => {
      alert('Link copied to clipboard!');
    });
  }

  canEdit(): boolean {
    if (!this.post || !this.currentUser) return false;
    return this.postService.canEditPost(this.post);
  }

  canDelete(): boolean {
    if (!this.post || !this.currentUser) return false;
    return this.postService.canDeletePost(this.post);
  }

  goBack(): void {
    this.router.navigate(['/feed']);
  }
}
