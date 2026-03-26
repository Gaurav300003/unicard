export type Status = 'draft' | 'published' | 'archived';

export interface UserRecord {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  lastLogin: any;
}

export interface UserProfile {
  id: string;
  uid: string;
  slug: string;
  fullName: string;
  headline: string;
  bio: string;
  profileImage: string;
  coverImage: string;
  location: string;
  languages: string[];
  categories: string[];
  verified: boolean;
  rating: number;
  totalFollowers: number;
  contactEmail: string;
  whatsappNumber: string;
  ownerEmail?: string;
  instagramHandle?: string;
  youtubeChannel?: string;
  status: Status;
  createdAt: string;
}

export interface ContentItem {
  id: string;
  uid: string;
  title: string;
  type: 'reel' | 'blog' | 'carousel';
  description: string;
  mediaUrl: string;
  thumbnailUrl: string;
  platform: string;
  externalUrl: string;
  views: number;
  likes: number;
  tags: string[];
  publishedAt: string;
  status: Status;
}

export interface LinkItem {
  id: string;
  uid: string;
  label: string;
  url: string;
  type: 'collab' | 'social' | 'booking';
  icon: string;
  position: number;
  active: boolean;
}

export interface LeadItem {
  id: string;
  uid: string;
  name: string;
  email: string;
  phone?: string;
  message: string;
  source: 'website' | 'whatsapp';
  status: 'new' | 'contacted';
  createdAt: string;
}

export interface NotableRole {
  id: string;
  uid: string;
  title: string;
  roleName: string;
  platform: string;
  year: number;
  description: string;
  posterUrl: string;
  imdbLink?: string;
  featured: boolean;
  position: number;
  status: 'draft' | 'published';
}

export interface Achievement {
  id: string;
  uid: string;
  title: string;
  organization: string;
  year: number;
  description: string;
  certificateUrl?: string;
  type: 'award' | 'milestone';
  position: number;
  status: 'draft' | 'published';
}

export interface Collaboration {
  id: string;
  uid: string;
  brandName: string;
  campaignName: string;
  deliverables: string;
  campaignDate: string;
  mediaUrl?: string;
  brandLogo?: string;
  testimonial?: string;
  featured: boolean;
  position: number;
  status: 'draft' | 'published';
}

export interface Testimonial {
  id: string;
  uid: string;
  clientName: string;
  feedback: string;
  rating: number;
  logoUrl?: string;
}
