import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PostService } from '../../services/post.service';
import { UserService } from '../../services/user.service';
import { Post, User, UserPreferences, Mood } from '../../models/app.models';
import { UiCardComponent } from '../../shared/ui-card/ui-card.component';
import { UiButtonComponent } from '../../shared/ui-button/ui-button.component';
import { UiTagComponent } from '../../shared/ui-tag/ui-tag.component';
import { UiInputComponent } from '../../shared/ui-input/ui-input.component';
import { PostDetailComponent } from '../post-detail/post-detail.component';
import { PostComposerComponent } from '../post-composer/post-composer.component';

@Component({
  selector: 'app-feed',
  imports: [CommonModule, 
    FormsModule, 
    UiCardComponent,
     UiButtonComponent,
      UiTagComponent,
       UiInputComponent,
        PostDetailComponent,
         PostComposerComponent],
  templateUrl: './feed.component.html',
  styleUrl: './feed.component.css'
})
export class FeedComponent implements OnInit {
  posts: Post[] = [];
  filteredPosts: Post[] = [];
  currentUser: User | null = null;
  
  searchQuery = '';
  preferences: UserPreferences = {
    sortBy: 'newest',
    filterTags: [],
    showSavedOnly: false
  };

  selectedPost: Post | null = null;
  showComposer = false;
  editingPost: Post | null = null;

  constructor(
    private postService: PostService,
    private userService: UserService
  ) {}

  ngOnInit(): void {
    this.currentUser = this.userService.getCurrentUser();
    this.loadPosts();
  }

  loadPosts(): void {
    this.posts = this.postService.getAllPosts();
    this.applyFilters();
  }

  applyFilters(): void {
    let filtered = [...this.posts];

   
    if (this.searchQuery.trim()) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(p => 
        p.title?.toLowerCase().includes(query) || 
        p.body.toLowerCase().includes(query)
      );
    }

    if (this.preferences.showSavedOnly && this.currentUser) {
      filtered = filtered.filter(p => 
        p.bookmarkedBy.includes(this.currentUser!.id)
      );
    }

    if (this.preferences.filterTeam) {
      filtered = filtered.filter(p => p.team === this.preferences.filterTeam);
    }

    if (this.preferences.filterMood) {
      filtered = filtered.filter(p => p.mood === this.preferences.filterMood);
    }

    if (this.preferences.filterTags.length > 0) {
      filtered = filtered.filter(p => 
        this.preferences.filterTags.some(tag => p.tags.includes(tag))
      );
    }

    if (this.preferences.sortBy === 'newest') {
      filtered.sort((a, b) => b.timestamp - a.timestamp);
    } else {
      filtered.sort((a, b) => a.timestamp - b.timestamp);
    }

    this.filteredPosts = filtered;
  }

  openPost(post: Post): void {
    this.selectedPost = post;
  }

  closePostDetail(): void {
    this.selectedPost = null;
    this.loadPosts(); 
  }

  openComposer(): void {
    this.editingPost = null;
    this.showComposer = true;
  }

  editPost(post: Post): void {
    this.editingPost = post;
    this.showComposer = true;
  }

  closeComposer(): void {
    this.showComposer = false;
    this.editingPost = null;
    this.loadPosts(); 
  }

  getRelativeTime(timestamp: number): string {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    
    if (seconds < 60) return 'just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
    
    return new Date(timestamp).toLocaleDateString();
  }

  getPreview(body: string): string {
    const maxLength = 150;
    if (body.length <= maxLength) return body;
    return body.substring(0, maxLength) + '...';
  }

  toggleSavedFilter(): void {
    this.preferences.showSavedOnly = !this.preferences.showSavedOnly;
    this.applyFilters();
  }

  onSearch(): void {
    this.applyFilters();
  }

}
