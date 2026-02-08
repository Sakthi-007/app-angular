import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Post, User, Mood, Draft } from '../../models/app.models';
import { PostService } from '../../services/post.service';
import { DraftService } from '../../services/draft.service';
import { UiModelComponent } from '../../shared/ui-model/ui-model.component';
import { UiButtonComponent } from '../../shared/ui-button/ui-button.component';
import { UiInputComponent } from '../../shared/ui-input/ui-input.component';

@Component({
  selector: 'app-post-composer',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    UiModelComponent,
    UiButtonComponent,
    UiInputComponent
  ],
  templateUrl: './post-composer.component.html',
  styleUrls: ['./post-composer.component.css']
})
export class PostComposerComponent implements OnInit, OnDestroy {
  @Input() currentUser: User | null = null;
  @Input() editingPost: Post | null = null;
  @Output() onClose = new EventEmitter<void>();

  title = '';
  body = '';
  tags: string[] = [];
  tagInput = '';
  mood: Mood = 'funny';
  
  moods: Mood[] = ['funny', 'sarcastic', 'wholesome', 'chaotic', 'relatable'];
  
  validationError = '';
  private autosaveInterval: any;

  constructor(
    private postService: PostService,
    private draftService: DraftService
  ) {}

  ngOnInit(): void {
    if (this.editingPost) {
      this.loadPostData();
    } else {
      this.loadDraft();
    }
    
    this.startAutosave();
  }

  ngOnDestroy(): void {
    this.stopAutosave();
  }

  loadPostData(): void {
    if (!this.editingPost) return;
    
    this.title = this.editingPost.title || '';
    this.body = this.editingPost.body;
    this.tags = [...this.editingPost.tags];
    this.mood = this.editingPost.mood;
  }

  loadDraft(): void {
    if (!this.currentUser) return;
    
    const draft = this.draftService.getDraft(
      this.currentUser.id, 
      this.editingPost?.id
    );
    
    if (draft) {
      this.title = draft.title || '';
      this.body = draft.body;
      this.tags = [...draft.tags];
      this.mood = draft.mood;
    }
  }

  startAutosave(): void {
    this.autosaveInterval = setInterval(() => {
      this.saveDraft();
    }, 3000); // Autosave every 3 seconds
  }

  stopAutosave(): void {
    if (this.autosaveInterval) {
      clearInterval(this.autosaveInterval);
    }
  }

  saveDraft(): void {
    if (!this.currentUser) return;
    
    const draft: Draft = {
      postId: this.editingPost?.id,
      title: this.title,
      body: this.body,
      tags: this.tags,
      mood: this.mood,
      lastSaved: Date.now()
    };
    
    this.draftService.saveDraft(this.currentUser.id, draft);
  }

  addTag(): void {
    const tag = this.tagInput.trim().toLowerCase().replace(/^#/, '');
    
    if (tag && !this.tags.includes(tag)) {
      this.tags.push(tag);
      this.tagInput = '';
    }
  }

  removeTag(tag: string): void {
    this.tags = this.tags.filter(t => t !== tag);
  }

  handleTagKeyPress(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      event.preventDefault();
      this.addTag();
    }
  }

  validate(): boolean {
    this.validationError = '';
    
    if (!this.body.trim()) {
      this.validationError = 'Meme body cannot be empty';
      return false;
    }
    
    return true;
  }

  submit(): void {
    if (!this.validate() || !this.currentUser) return;
    
    if (this.editingPost) {
      // Update existing post
      this.postService.updatePost(this.editingPost.id, {
        title: this.title.trim() || undefined,
        body: this.body.trim(),
        tags: this.tags,
        mood: this.mood
      });
    } else {
      // Create new post
      this.postService.createPost({
        authorId: this.currentUser.id,
        authorName: this.currentUser.name,
        team: this.currentUser.team,
        title: this.title.trim() || undefined,
        body: this.body.trim(),
        tags: this.tags,
        mood: this.mood
      });
    }
    
    // Clear draft
    this.draftService.clearDraft(this.currentUser.id, this.editingPost?.id);
    
    this.onClose.emit();
  }

  cancel(): void {
    if (confirm('Discard changes? Your draft will be saved.')) {
      this.saveDraft();
      this.onClose.emit();
    }
  }

  clearDraft(): void {
    if (!this.currentUser) return;
    
    if (confirm('Clear draft and start fresh?')) {
      this.draftService.clearDraft(this.currentUser.id, this.editingPost?.id);
      this.title = '';
      this.body = '';
      this.tags = [];
      this.mood = 'funny';
    }
  }
}