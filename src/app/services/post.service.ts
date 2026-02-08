import { Injectable } from '@angular/core';
import { StorageService } from './storage.service';
import { Post, Mood, PostFlag } from '../models/app.models';

@Injectable({
  providedIn: 'root'
})
export class PostService {
  private readonly POSTS_KEY = 'posts';

  constructor(private storage: StorageService) {
    this.initializePosts();
  }

  private initializePosts(): void {
    const posts = this.getAllPosts();
    if (!posts || posts.length === 0) {
      this.seedInitialData();
    }
  }

  private seedInitialData(): void {
    const seedPosts: Post[] = [
      {
        id: this.generateId(),
        authorId: 'user-1',
        authorName: 'John Doe',
        team: 'Engineering',
        title: 'My first day at HashedIn',
        body: 'POV: You realize the coffee machine is the most important tech in the office ☕',
        tags: ['office-life', 'coffee'],
        mood: 'funny',
        timestamp: Date.now() - 86400000,
        likedBy: [],
        bookmarkedBy: [],
        flaggedBy: []
      },
      {
        id: this.generateId(),
        authorId: 'user-2',
        authorName: 'Jane Smith',
        team: 'Design',
        body: 'When the client says "make it pop" ||I just increase the font size by 2px||',
        tags: ['design', 'clients'],
        mood: 'sarcastic',
        timestamp: Date.now() - 43200000,
        likedBy: [],
        bookmarkedBy: [],
        flaggedBy: []
      },
      {
        id: this.generateId(),
        authorId: 'user-3',
        authorName: 'Bob Wilson',
        team: 'Engineering',
        title: 'Code Review Haiku',
        body: 'Code review comments\nThirty suggestions posted\nAll say "nit: spacing"',
        tags: ['coding', 'code-review'],
        mood: 'relatable',
        timestamp: Date.now() - 7200000,
        likedBy: [],
        bookmarkedBy: [],
        flaggedBy: []
      }
    ];

    this.storage.set(this.POSTS_KEY, seedPosts);
  }

  getAllPosts(): Post[] {
    return this.storage.get<Post[]>(this.POSTS_KEY) || [];
  }

  getPostById(id: string): Post | undefined {
    return this.getAllPosts().find(p => p.id === id);
  }

  createPost(post: Omit<Post, 'id' | 'timestamp' | 'likedBy' | 'bookmarkedBy' | 'flaggedBy'>): Post {
    const newPost: Post = {
      ...post,
      id: this.generateId(),
      timestamp: Date.now(),
      likedBy: [],
      bookmarkedBy: [],
      flaggedBy: []
    };

    const posts = this.getAllPosts();
    posts.unshift(newPost);
    this.storage.set(this.POSTS_KEY, posts);
    return newPost;
  }

  updatePost(id: string, updates: Partial<Post>): Post | null {
    const posts = this.getAllPosts();
    const index = posts.findIndex(p => p.id === id);
    
    if (index === -1) return null;

    posts[index] = { ...posts[index], ...updates };
    this.storage.set(this.POSTS_KEY, posts);
    return posts[index];
  }

  deletePost(id: string): boolean {
    const posts = this.getAllPosts();
    const filtered = posts.filter(p => p.id !== id);
    
    if (filtered.length === posts.length) return false;
    
    this.storage.set(this.POSTS_KEY, filtered);
    return true;
  }

  toggleLike(postId: string, userId: string): void {
    const post = this.getPostById(postId);
    if (!post) return;

    const index = post.likedBy.indexOf(userId);
    if (index > -1) {
      post.likedBy.splice(index, 1);
    } else {
      post.likedBy.push(userId);
    }

    this.updatePost(postId, { likedBy: post.likedBy });
  }

  toggleBookmark(postId: string, userId: string): void {
    const post = this.getPostById(postId);
    if (!post) return;

    const index = post.bookmarkedBy.indexOf(userId);
    if (index > -1) {
      post.bookmarkedBy.splice(index, 1);
    } else {
      post.bookmarkedBy.push(userId);
    }

    this.updatePost(postId, { bookmarkedBy: post.bookmarkedBy });
  }

  flagPost(postId: string, userId: string, reason: string): void {
    const post = this.getPostById(postId);
    if (!post) return;

    const flag: PostFlag = {
      userId,
      reason,
      timestamp: Date.now()
    };

    post.flaggedBy.push(flag);
    this.updatePost(postId, { flaggedBy: post.flaggedBy });
  }

  private generateId(): string {
    return `post-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}