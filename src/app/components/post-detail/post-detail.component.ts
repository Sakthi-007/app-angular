import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Post, User } from '../../models/app.models';
import { PostService } from '../../services/post.service';
import { UiModelComponent } from '../../shared/ui-model/ui-model.component';
import { UiButtonComponent } from '../../shared/ui-button/ui-button.component';
import { UiTagComponent } from '../../shared/ui-tag/ui-tag.component';
import { FormsModule } from '@angular/forms';

interface SpoilerSegment {
  text: string;
  isSpoiler: boolean;
  isRevealed: boolean;
}

@Component({
  selector: 'app-post-detail',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    UiModelComponent,
    UiButtonComponent,
    UiTagComponent
  ],
  templateUrl: './post-detail.component.html',
  styleUrls: ['./post-detail.component.css']
})
export class PostDetailComponent implements OnInit {
  @Input() post!: Post;
  @Input() currentUser: User | null = null;
  @Output() onClose = new EventEmitter<void>();
  @Output() onEdit = new EventEmitter<Post>();

  segments: SpoilerSegment[] = [];
  allSpoilersRevealed = false;
  isLiked = false;
  isBookmarked = false;
  showFlagDialog = false;
  flagReason = '';

  constructor(private postService: PostService) {}

  ngOnInit(): void {
    this.parseSpoilers();
    this.updateUserActions();
  }

  parseSpoilers(): void {
    const text = this.post.body;
    const spoilerRegex = /\|\|(.+?)\|\|/g;
    let lastIndex = 0;
    const segments: SpoilerSegment[] = [];
    let match;

    while ((match = spoilerRegex.exec(text)) !== null) {
      // Add text before spoiler
      if (match.index > lastIndex) {
        segments.push({
          text: text.substring(lastIndex, match.index),
          isSpoiler: false,
          isRevealed: false
        });
      }

      // Add spoiler
      segments.push({
        text: match[1],
        isSpoiler: true,
        isRevealed: false
      });

      lastIndex = match.index + match[0].length;
    }

    // Add remaining text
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

  updateUserActions(): void {
    if (this.currentUser) {
      this.isLiked = this.post.likedBy.includes(this.currentUser.id);
      this.isBookmarked = this.post.bookmarkedBy.includes(this.currentUser.id);
    }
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
    if (!this.currentUser) return;
    
    this.postService.toggleLike(this.post.id, this.currentUser.id);
    this.isLiked = !this.isLiked;
    
    // Update local post object
    if (this.isLiked) {
      this.post.likedBy.push(this.currentUser.id);
    } else {
      const index = this.post.likedBy.indexOf(this.currentUser.id);
      if (index > -1) this.post.likedBy.splice(index, 1);
    }
  }

  toggleBookmark(): void {
    if (!this.currentUser) return;
    
    this.postService.toggleBookmark(this.post.id, this.currentUser.id);
    this.isBookmarked = !this.isBookmarked;
    
    // Update local post object
    if (this.isBookmarked) {
      this.post.bookmarkedBy.push(this.currentUser.id);
    } else {
      const index = this.post.bookmarkedBy.indexOf(this.currentUser.id);
      if (index > -1) this.post.bookmarkedBy.splice(index, 1);
    }
  }

  editPost(): void {
    this.onEdit.emit(this.post);
    this.onClose.emit();
  }

  deletePost(): void {
    if (confirm('Are you sure you want to delete this meme?')) {
      this.postService.deletePost(this.post.id);
      this.onClose.emit();
    }
  }

  openFlagDialog(): void {
    this.showFlagDialog = true;
  }

  submitFlag(): void {
    if (!this.currentUser || !this.flagReason.trim()) return;
    
    this.postService.flagPost(this.post.id, this.currentUser.id, this.flagReason);
    this.showFlagDialog = false;
    this.flagReason = '';
    alert('Post flagged successfully');
  }

  cancelFlag(): void {
    this.showFlagDialog = false;
    this.flagReason = '';
  }

  copyLink(): void {
    const link = `meme://${this.post.id}`;
    navigator.clipboard.writeText(link).then(() => {
      alert('Link copied to clipboard!');
    });
  }

  canEdit(): boolean {
    return this.currentUser?.id === this.post.authorId;
  }

  getRelativeTime(timestamp: number): string {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    
    if (seconds < 60) return 'just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
    
    return new Date(timestamp).toLocaleDateString();
  }
}