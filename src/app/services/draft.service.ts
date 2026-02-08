import { Injectable } from '@angular/core';
import { StorageService } from './storage.service';
import { Draft } from '../models/app.models';
@Injectable({
  providedIn: 'root'
})
export class DraftService {
  
  constructor(private storage: StorageService) {}

  private getDraftKey(userId: string, postId?: string): string {
    return postId 
      ? `draft:${userId}:post:${postId}`
      : `draft:${userId}:new`;
  }

  saveDraft(userId: string, draft: Draft): void {
    const key = this.getDraftKey(userId, draft.postId);
    const draftWithTimestamp: Draft = {
      ...draft,
      lastSaved: Date.now()
    };
    this.storage.set(key, draftWithTimestamp);
  }

  getDraft(userId: string, postId?: string): Draft | null {
    const key = this.getDraftKey(userId, postId);
    return this.storage.get<Draft>(key);
  }

  clearDraft(userId: string, postId?: string): void {
    const key = this.getDraftKey(userId, postId);
    this.storage.remove(key);
  }
}
