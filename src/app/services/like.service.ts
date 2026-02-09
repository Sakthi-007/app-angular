import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Like } from '../models/app.models';
import { environment } from '../../environments/environment';
import { AuthService } from '../core/services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class LikeService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private apiUrl = `${environment.apiUrl}/likes`;

  /**
   * Get all likes for a specific post
   */
  getLikesByPost(postId: string): Observable<Like[]> {
    const params = new HttpParams().set('postId', postId);
    return this.http.get<Like[]>(this.apiUrl, { params });
  }

  /**
   * Get all likes by a specific user
   */
  getLikesByUser(userId: number): Observable<Like[]> {
    const params = new HttpParams().set('userId', userId.toString());
    return this.http.get<Like[]>(this.apiUrl, { params });
  }

  /**
   * Check if current user liked a post
   */
  isLikedByCurrentUser(postId: string): Observable<boolean> {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) return new Observable(observer => observer.next(false));

    const params = new HttpParams()
      .set('postId', postId)
      .set('userId', currentUser.id.toString());

    return this.http.get<Like[]>(this.apiUrl, { params }).pipe(
      map(likes => likes.length > 0)
    );
  }

  /**
   * Like a post
   */
  likePost(postId: string): Observable<Like> {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) throw new Error('User must be authenticated');

    const like: Omit<Like, 'id'> = {
      userId: currentUser.id,
      postId,
      timestamp: Date.now()
    };

    return this.http.post<Like>(this.apiUrl, like);
  }

  /**
   * Unlike a post
   */
  unlikePost(postId: string): Observable<void> {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) throw new Error('User must be authenticated');

    const params = new HttpParams()
      .set('postId', postId)
      .set('userId', currentUser.id.toString());

    return this.http.get<Like[]>(this.apiUrl, { params }).pipe(
      map(likes => {
        if (likes.length > 0) {
          return likes[0].id;
        }
        throw new Error('Like not found');
      }),
      map(likeId => {
        this.http.delete<void>(`${this.apiUrl}/${likeId}`).subscribe();
      })
    );
  }

  /**
   * Toggle like status
   */
  toggleLike(postId: string): Observable<'liked' | 'unliked'> {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) throw new Error('User must be authenticated');

    const params = new HttpParams()
      .set('postId', postId)
      .set('userId', currentUser.id.toString());

    return this.http.get<Like[]>(this.apiUrl, { params }).pipe(
      map(likes => {
        if (likes.length > 0) {
          // Unlike
          this.http.delete<void>(`${this.apiUrl}/${likes[0].id}`).subscribe();
          return 'unliked';
        } else {
          // Like
          const like: Omit<Like, 'id'> = {
            userId: currentUser.id,
            postId,
            timestamp: Date.now()
          };
          this.http.post<Like>(this.apiUrl, like).subscribe();
          return 'liked';
        }
      })
    );
  }

  /**
   * Get like count for a post
   */
  getLikeCount(postId: string): Observable<number> {
    const params = new HttpParams().set('postId', postId);
    return this.http.get<Like[]>(this.apiUrl, { params }).pipe(
      map(likes => likes.length)
    );
  }
}
