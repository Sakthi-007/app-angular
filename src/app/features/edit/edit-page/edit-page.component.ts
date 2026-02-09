import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, FormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PostService } from '../../../services/post-http.service';
import { DraftService } from '../../../services/draft.service';
import { AuthService } from '../../../core/services/auth.service';
import { CanComponentDeactivate } from '../../../core/guards/can-deactivate.guard';
import { Mood, Post } from '../../../models/app.models';
import { UiButtonComponent } from '../../../shared/ui-button/ui-button.component';

@Component({
  selector: 'app-edit-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, UiButtonComponent],
  templateUrl: './edit-page.component.html',
  styleUrl: './edit-page.component.css'
})
export class EditPageComponent implements OnInit, OnDestroy, CanComponentDeactivate {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private postService = inject(PostService);
  private draftService = inject(DraftService);
  private authService = inject(AuthService);

  editForm!: FormGroup;
  currentUser = this.authService.getCurrentUser();
  post: Post | null = null;
  postId = '';
  moods: Mood[] = ['funny', 'sarcastic', 'wholesome', 'chaotic', 'relatable'];
  tagInput = '';
  tags: string[] = [];
  isLoading = true;
  isSubmitting = false;
  validationError = '';
  private autosaveInterval: any;

  ngOnInit(): void {
    if (!this.currentUser) {
      this.router.navigate(['/auth/login']);
      return;
    }

    this.editForm = this.fb.group({
      title: [''],
      body: ['', [Validators.required, Validators.minLength(1)]],
      mood: ['funny', Validators.required]
    });

    this.route.params.subscribe(params => {
      this.postId = params['id'];
      this.loadPost();
    });
  }

  ngOnDestroy(): void {
    this.stopAutosave();
  }

  loadPost(): void {
    this.postService.getPostById(this.postId).subscribe({
      next: (post) => {
        this.post = post;
        
        // Check if user can edit this post
        if (!this.postService.canEditPost(post)) {
          alert('You do not have permission to edit this post');
          this.router.navigate(['/post', this.postId]);
          return;
        }

        // Load draft first, then post data
        const draft = this.getDraft();
        if (draft) {
          this.editForm.patchValue({
            title: draft.title || '',
            body: draft.body,
            mood: draft.mood
          });
          this.tags = [...draft.tags];
        } else {
          this.editForm.patchValue({
            title: post.title || '',
            body: post.body,
            mood: post.mood
          });
          this.tags = [...post.tags];
        }

        this.isLoading = false;
        this.startAutosave();
      },
      error: () => {
        this.validationError = 'Failed to load post';
        this.isLoading = false;
      }
    });
  }

  getDraft() {
    if (!this.currentUser) return null;
    return this.draftService.getDraft(`${this.currentUser.id}:post:${this.postId}`);
  }

  startAutosave(): void {
    this.autosaveInterval = setInterval(() => {
      this.saveDraft();
    }, 3000);
  }

  stopAutosave(): void {
    if (this.autosaveInterval) {
      clearInterval(this.autosaveInterval);
    }
  }

  saveDraft(): void {
    if (!this.currentUser || !this.editForm.value.body.trim()) return;

    const draft = {
      title: this.editForm.value.title,
      body: this.editForm.value.body,
      tags: this.tags,
      mood: this.editForm.value.mood,
      lastSaved: Date.now()
    };

    this.draftService.saveDraft(`${this.currentUser.id}:post:${this.postId}`, draft);
  }

  addTag(): void {
    const tag = this.tagInput.trim().toLowerCase().replace(/^#/, '');
    if (tag && !this.tags.includes(tag) && this.tags.length < 10) {
      this.tags.push(tag);
      this.tagInput = '';
      this.editForm.markAsDirty();
    }
  }

  removeTag(tag: string): void {
    this.tags = this.tags.filter(t => t !== tag);
    this.editForm.markAsDirty();
  }

  handleTagKeyPress(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      event.preventDefault();
      this.addTag();
    }
  }

  onSubmit(): void {
    if (this.editForm.invalid) {
      this.validationError = 'Please fill in required fields';
      Object.keys(this.editForm.controls).forEach(key => {
        this.editForm.get(key)?.markAsTouched();
      });
      return;
    }

    if (!this.currentUser || !this.post) return;

    const trimmedBody = this.editForm.value.body.trim();
    if (!trimmedBody) {
      this.validationError = 'Meme body cannot be empty';
      return;
    }

    this.isSubmitting = true;
    this.validationError = '';

    const updateData = {
      title: this.editForm.value.title.trim() || undefined,
      body: trimmedBody,
      tags: this.tags,
      mood: this.editForm.value.mood
    };

    this.postService.updatePost(this.postId, updateData).subscribe({
      next: (updatedPost) => {
        // Clear draft
        this.draftService.clearDraft(`${this.currentUser!.id}:post:${this.postId}`);
        // Mark form as pristine
        this.editForm.markAsPristine();
        // Navigate to post detail
        this.router.navigate(['/post', this.postId]);
      },
      error: () => {
        this.isSubmitting = false;
        this.validationError = 'Failed to update post. Please try again.';
      }
    });
  }

  cancel(): void {
    if (this.editForm.dirty) {
      if (confirm('Discard changes? Your draft will be saved.')) {
        this.saveDraft();
        this.router.navigate(['/post', this.postId]);
      }
    } else {
      this.router.navigate(['/post', this.postId]);
    }
  }

  clearDraft(): void {
    if (!this.currentUser || !this.post) return;

    if (confirm('Restore original content and clear draft?')) {
      this.draftService.clearDraft(`${this.currentUser.id}:post:${this.postId}`);
      this.editForm.patchValue({
        title: this.post.title || '',
        body: this.post.body,
        mood: this.post.mood
      });
      this.tags = [...this.post.tags];
      this.editForm.markAsPristine();
    }
  }

  canDeactivate(): boolean {
    if (this.editForm.dirty && !this.isSubmitting) {
      this.saveDraft();
      return confirm('You have unsaved changes. Your draft has been saved. Do you want to leave?');
    }
    return true;
  }
}
