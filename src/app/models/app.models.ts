// User model with role-based authentication
export interface User {
  id: number;
  email: string;
  name: string;
  team: string;
  role: 'user' | 'admin';
}

// Post model with soft delete support
export interface Post {
  id: string;
  userId: number; // Foreign key to user
  authorName: string;
  team: string;
  title?: string;
  body: string;
  tags: string[];
  mood: Mood;
  timestamp: number;
  deleted: boolean; // Soft delete flag
}

export type Mood = 'funny' | 'sarcastic' | 'wholesome' | 'chaotic' | 'relatable';

// Like entity (separate table)
export interface Like {
  id: string;
  userId: number;
  postId: string;
  timestamp: number;
}

// Bookmark entity (separate table)
export interface Bookmark {
  id: string;
  userId: number;
  postId: string;
  timestamp: number;
}

// Flag/Report entity (separate table)
export interface Flag {
  id: string;
  userId: number;
  postId: string;
  reason: string;
  timestamp: number;
  status: 'open' | 'closed'; // Admin can close flags
}

// Draft model for client-side storage
export interface Draft {
  postId?: string; // undefined for new posts
  title?: string;
  body: string;
  tags: string[];
  mood: Mood;
  lastSaved: number;
}

// User preferences for filters
export interface UserPreferences {
  sortBy: 'newest' | 'oldest';
  filterTeam?: string;
  filterMood?: Mood;
  filterTags: string[];
  showSavedOnly: boolean;
  showLikedOnly: boolean;
  showDeleted: boolean; // Admin only
}

// Auth response from json-server-auth
export interface AuthResponse {
  accessToken: string;
  user: User;
}

// Login credentials
export interface LoginCredentials {
  email: string;
  password: string;
}

// Registration data
export interface RegisterData {
  email: string;
  password: string;
  name: string;
  team: string;
  role?: 'user' | 'admin'; // Defaults to 'user'
}

// Post with aggregated counts (for display)
export interface PostWithCounts extends Post {
  likeCount: number;
  bookmarkCount: number;
  flagCount: number;
  isLikedByCurrentUser: boolean;
  isBookmarkedByCurrentUser: boolean;
}