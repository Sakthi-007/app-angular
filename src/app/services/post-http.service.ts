import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, combineLatest, map } from 'rxjs';
import { Post, PostWithCounts, Mood } from '../models/app.models';
import { environment } from '../../environments/environment';
import { AuthService } from '../core/services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class PostService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private apiUrl = `${environment.apiUrl}/posts`;

  /**
   * Get all posts with optional filters
   */
  getAllPosts(filters?: {
    q?: string;
    team?: string;
    tags?: string;
    mood?: Mood;
    sort?: 'newest' | 'oldest';
    showDeleted?: boolean;
  }): Observable<Post[]> {
    let params = new HttpParams();

    if (filters?.q) {
      params = params.set('q', filters.q);
    }
    if (filters?.team) {
      params = params.set('team', filters.team);
    }
    if (filters?.mood) {
      params = params.set('mood', filters.mood);
    }

    return this.http.get<Post[]>(this.apiUrl, { params }).pipe(
      map(posts => {
        // Filter out deleted posts unless admin explicitly wants to see them
        if (!filters?.showDeleted) {
          posts = posts.filter(p => !p.deleted);
        }

        // Client-side tag filtering (json-server doesn't support array filtering)
        if (filters?.tags) {
          const tagArray = filters.tags.split(',');
          posts = posts.filter(p => 
            tagArray.some(tag => p.tags.includes(tag))
          );
        }

        // Sort
        if (filters?.sort === 'oldest') {
          posts.sort((a, b) => a.timestamp - b.timestamp);
        } else {
          posts.sort((a, b) => b.timestamp - a.timestamp);
        }

        return posts;
      })
    );
  }

  /**
   * Get a single post by ID
   */
  getPostById(id: string): Observable<Post> {
    return this.http.get<Post>(`${this.apiUrl}/${id}`);
  }

  /**
   * Create a new post
   */
  createPost(post: Omit<Post, 'id' | 'timestamp' | 'deleted'>): Observable<Post> {
    const newPost = {
      ...post,
      timestamp: Date.now(),
      deleted: false
    };
    return this.http.post<Post>(this.apiUrl, newPost);
  }

  /**
   * Update an existing post
   */
  updatePost(id: string, updates: Partial<Post>): Observable<Post> {
    return this.http.patch<Post>(`${this.apiUrl}/${id}`, updates);
  }

  /**
   * Soft delete a post (admin or owner)
   */
  softDeletePost(id: string): Observable<Post> {
    return this.http.patch<Post>(`${this.apiUrl}/${id}`, { deleted: true });
  }

  /**
   * Restore a soft-deleted post (admin only)
   */
  restorePost(id: string): Observable<Post> {
    return this.http.patch<Post>(`${this.apiUrl}/${id}`, { deleted: false });
  }

  /**
   * Hard delete a post (admin only)
   */
  deletePost(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  /**
   * Check if current user can edit a post
   */
  canEditPost(post: Post): boolean {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) return false;
    return currentUser.id === post.userId || currentUser.role === 'admin';
  }

  /**
   * Check if current user can delete a post
   */
  canDeletePost(post: Post): boolean {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) return false;
    return currentUser.id === post.userId || currentUser.role === 'admin';
  }
}
