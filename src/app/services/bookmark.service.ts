import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Bookmark } from '../models/app.models';
import { environment } from '../../environments/environment';
import { AuthService } from '../core/services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class BookmarkService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private apiUrl = `${environment.apiUrl}/bookmarks`;

  /**
   * Get all bookmarks for a specific post
   */
  getBookmarksByPost(postId: string): Observable<Bookmark[]> {
    const params = new HttpParams().set('postId', postId);
    return this.http.get<Bookmark[]>(this.apiUrl, { params });
  }

  /**
   * Get all bookmarks by a specific user
   */
  getBookmarksByUser(userId: number): Observable<Bookmark[]> {
    const params = new HttpParams().set('userId', userId.toString());
    return this.http.get<Bookmark[]>(this.apiUrl, { params });
  }

  /**
   * Check if current user bookmarked a post
   */
  isBookmarkedByCurrentUser(postId: string): Observable<boolean> {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) return new Observable(observer => observer.next(false));

    const params = new HttpParams()
      .set('postId', postId)
      .set('userId', currentUser.id.toString());

    return this.http.get<Bookmark[]>(this.apiUrl, { params }).pipe(
      map(bookmarks => bookmarks.length > 0)
    );
  }

  /**
   * Bookmark a post
   */
  bookmarkPost(postId: string): Observable<Bookmark> {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) throw new Error('User must be authenticated');

    const bookmark: Omit<Bookmark, 'id'> = {
      userId: currentUser.id,
      postId,
      timestamp: Date.now()
    };

    return this.http.post<Bookmark>(this.apiUrl, bookmark);
  }

  /**
   * Remove bookmark
   */
  unbookmarkPost(postId: string): Observable<void> {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) throw new Error('User must be authenticated');

    const params = new HttpParams()
      .set('postId', postId)
      .set('userId', currentUser.id.toString());

    return this.http.get<Bookmark[]>(this.apiUrl, { params }).pipe(
      map(bookmarks => {
        if (bookmarks.length > 0) {
          return bookmarks[0].id;
        }
        throw new Error('Bookmark not found');
      }),
      map(bookmarkId => {
        this.http.delete<void>(`${this.apiUrl}/${bookmarkId}`).subscribe();
      })
    );
  }

  /**
   * Toggle bookmark status
   */
  toggleBookmark(postId: string): Observable<'bookmarked' | 'unbookmarked'> {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) throw new Error('User must be authenticated');

    const params = new HttpParams()
      .set('postId', postId)
      .set('userId', currentUser.id.toString());

    return this.http.get<Bookmark[]>(this.apiUrl, { params }).pipe(
      map(bookmarks => {
        if (bookmarks.length > 0) {
          // Remove bookmark
          this.http.delete<void>(`${this.apiUrl}/${bookmarks[0].id}`).subscribe();
          return 'unbookmarked';
        } else {
          // Add bookmark
          const bookmark: Omit<Bookmark, 'id'> = {
            userId: currentUser.id,
            postId,
            timestamp: Date.now()
          };
          this.http.post<Bookmark>(this.apiUrl, bookmark).subscribe();
          return 'bookmarked';
        }
      })
    );
  }

  /**
   * Get bookmark count for a post
   */
  getBookmarkCount(postId: string): Observable<number> {
    const params = new HttpParams().set('postId', postId);
    return this.http.get<Bookmark[]>(this.apiUrl, { params }).pipe(
      map(bookmarks => bookmarks.length)
    );
  }
}
