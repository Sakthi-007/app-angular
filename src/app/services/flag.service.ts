import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Flag } from '../models/app.models';
import { environment } from '../../environments/environment';
import { AuthService } from '../core/services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class FlagService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private apiUrl = `${environment.apiUrl}/flags`;

  /**
   * Get all flags (admin only)
   */
  getAllFlags(filters?: {
    status?: 'open' | 'closed';
    postId?: string;
  }): Observable<Flag[]> {
    let params = new HttpParams();

    if (filters?.status) {
      params = params.set('status', filters.status);
    }
    if (filters?.postId) {
      params = params.set('postId', filters.postId);
    }

    return this.http.get<Flag[]>(this.apiUrl, { params });
  }

  /**
   * Get flags for a specific post
   */
  getFlagsByPost(postId: string): Observable<Flag[]> {
    const params = new HttpParams().set('postId', postId);
    return this.http.get<Flag[]>(this.apiUrl, { params });
  }

  /**
   * Report/flag a post
   */
  flagPost(postId: string, reason: string): Observable<Flag> {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) throw new Error('User must be authenticated');

    const flag: Omit<Flag, 'id'> = {
      userId: currentUser.id,
      postId,
      reason,
      timestamp: Date.now(),
      status: 'open'
    };

    return this.http.post<Flag>(this.apiUrl, flag);
  }

  /**
   * Close a flag (admin only)
   */
  closeFlag(flagId: string): Observable<Flag> {
    return this.http.patch<Flag>(`${this.apiUrl}/${flagId}`, { status: 'closed' });
  }

  /**
   * Get flag count for a post
   */
  getFlagCount(postId: string): Observable<number> {
    const params = new HttpParams().set('postId', postId).set('status', 'open');
    return this.http.get<Flag[]>(this.apiUrl, { params }).pipe(
      map(flags => flags.length)
    );
  }

  /**
   * Check if current user has flagged a post
   */
  hasFlaggedPost(postId: string): Observable<boolean> {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) return new Observable(observer => observer.next(false));

    const params = new HttpParams()
      .set('postId', postId)
      .set('userId', currentUser.id.toString());

    return this.http.get<Flag[]>(this.apiUrl, { params }).pipe(
      map(flags => flags.length > 0)
    );
  }
}
