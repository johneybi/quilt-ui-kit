export type BoardDensity = 'comfortable' | 'compact';
export type BoardSort = 'latest' | 'popular' | 'comments';

export interface BoardPost {
    id: string;
    title: string;
    href: string;
    author: string;
    category?: string;
    excerpt?: string;
    tags?: string[];
    createdAt: string;
    views: number;
    comments: number;
    likes: number;
    isNotice?: boolean;
    isNew?: boolean;
    hasImages?: boolean;
}

export interface CommunityComment {
    id: string;
    author: string;
    content: string;
    createdAt: string;
    likes?: number;
    depth?: number;
    isAuthor?: boolean;
    deleted?: boolean;
}
