import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, FormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { PostService } from '../../../services/post-http.service';
import { DraftService } from '../../../services/draft.service';
import { AuthService } from '../../../core/services/auth.service';
import { CanComponentDeactivate } from '../../../core/guards/can-deactivate.guard';
import { Mood } from '../../../models/app.models';
import { UiButtonComponent } from '../../../shared/ui-button/ui-button.component';

@Component({
  selector: 'app-compose-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, UiButtonComponent],
  templateUrl: './compose-page.component.html',
  styleUrl: './compose-page.component.css'
})
export class ComposePageComponent implements OnInit, OnDestroy, CanComponentDeactivate {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private postService = inject(PostService);
  private draftService = inject(DraftService);
  private authService = inject(AuthService);

  composeForm!: FormGroup;
  currentUser = this.authService.getCurrentUser();
  moods: Mood[] = ['funny', 'sarcastic', 'wholesome', 'chaotic', 'relatable'];
  tagInput = '';
  tags: string[] = [];
  isSubmitting = false;
  validationError = '';
  private autosaveInterval: any;

  ngOnInit(): void {
    if (!this.currentUser) {
      this.router.navigate(['/auth/login']);
      return;
    }

    this.composeForm = this.fb.group({
      title: [''],
      body: ['', [Validators.required, Validators.minLength(1)]],
      mood: ['funny', Validators.required]
    });

    this.loadDraft();
    this.startAutosave();
  }

  ngOnDestroy(): void {
    this.stopAutosave();
  }

  loadDraft(): void {
    if (!this.currentUser) return;

    const draft = this.draftService.getDraft(this.currentUser.id.toString());
    if (draft) {
      this.composeForm.patchValue({
        title: draft.title || '',
        body: draft.body,
        mood: draft.mood
      });
      this.tags = [...draft.tags];
    }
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
    if (!this.currentUser || !this.composeForm.value.body.trim()) return;

    const draft = {
      title: this.composeForm.value.title,
      body: this.composeForm.value.body,
      tags: this.tags,
      mood: this.composeForm.value.mood,
      lastSaved: Date.now()
    };

    this.draftService.saveDraft(this.currentUser.id.toString(), draft);
  }

  addTag(): void {
    const tag = this.tagInput.trim().toLowerCase().replace(/^#/, '');
    if (tag && !this.tags.includes(tag) && this.tags.length < 10) {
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

  onSubmit(): void {
    if (this.composeForm.invalid) {
      this.validationError = 'Please fill in required fields';
      Object.keys(this.composeForm.controls).forEach(key => {
        this.composeForm.get(key)?.markAsTouched();
      });
      return;
    }

    if (!this.currentUser) return;

    const trimmedBody = this.composeForm.value.body.trim();
    if (!trimmedBody) {
      this.validationError = 'Meme body cannot be empty';
      return;
    }

    this.isSubmitting = true;
    this.validationError = '';

    const postData = {
      userId: this.currentUser.id,
      authorName: this.currentUser.name,
      team: this.currentUser.team,
      title: this.composeForm.value.title.trim() || undefined,
      body: trimmedBody,
      tags: this.tags,
      mood: this.composeForm.value.mood
    };

    this.postService.createPost(postData).subscribe({
      next: (post) => {
        // Clear draft
        this.draftService.clearDraft(this.currentUser!.id.toString());
        // Mark form as pristine so canDeactivate doesn't prompt
        this.composeForm.markAsPristine();
        // Navigate to the new post
        this.router.navigate(['/post', post.id]);
      },
      error: (err) => {
        this.isSubmitting = false;
        this.validationError = 'Failed to create post. Please try again.';
      }
    });
  }

  cancel(): void {
    if (this.composeForm.dirty) {
      if (confirm('Discard changes? Your draft will be saved.')) {
        this.saveDraft();
        this.router.navigate(['/feed']);
      }
    } else {
      this.router.navigate(['/feed']);
    }
  }

  clearDraft(): void {
    if (!this.currentUser) return;

    if (confirm('Clear draft and start fresh?')) {
      this.draftService.clearDraft(this.currentUser.id.toString());
      this.composeForm.reset({ mood: 'funny' });
      this.tags = [];
    }
  }

  canDeactivate(): boolean {
    if (this.composeForm.dirty && !this.isSubmitting) {
      this.saveDraft();
      return confirm('You have unsaved changes. Your draft has been saved. Do you want to leave?');
    }
    return true;
  }
}
