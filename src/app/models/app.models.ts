export interface User {
  id: string;
  name: string;
  email: string;
  team: string;
}

export interface Post {
  id: string;
  authorId: string;
  authorName: string;
  team: string;
  title?: string;
  body: string;
  tags: string[];
  mood: Mood;
  timestamp: number;
  likedBy: string[]; // user IDs
  bookmarkedBy: string[]; // user IDs
  flaggedBy: PostFlag[];
}

export type Mood = 'funny' | 'sarcastic' | 'wholesome' | 'chaotic' | 'relatable';

export interface PostFlag {
  userId: string;
  reason: string;
  timestamp: number;
}

export interface Draft {
  postId?: string; // undefined for new posts
  title?: string;
  body: string;
  tags: string[];
  mood: Mood;
  lastSaved: number;
}

export interface UserPreferences {
  sortBy: 'newest' | 'oldest';
  filterTeam?: string;
  filterMood?: Mood;
  filterTags: string[];
  showSavedOnly: boolean;
}