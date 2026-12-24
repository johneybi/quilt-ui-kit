import { resolve } from '$app/paths';
import { getMockFreePosts, getMockFreeComments } from '$lib/api/mock-data';
import type { BoardPost, CommunityComment } from '$lib/community/types';

export const demoNow = new Date();
const ago = (minutes: number) => new Date(demoNow.getTime() - minutes * 60_000).toISOString();

// 커뮤니티에서 이미 사용하던 제목·본문·작성자·태그를 재사용합니다.
// 카운트와 시간만 고정하여 프리뷰와 서버 렌더링을 안정적으로 유지합니다.
export const demoPosts: BoardPost[] = getMockFreePosts(1, 24).items.map((post, index) => ({
    id: post.id,
    title: post.title,
    href: resolve('/free/[id]', { id: post.id }),
    author: post.author,
    category: post.tags?.[0],
    tags: post.tags,
    excerpt: post.content,
    createdAt: ago(index * 12),
    views: 124 + index * 87,
    comments: (index * 7) % 43,
    likes: (index * 13) % 61,
    isNew: index < 3,
    hasImages: !!post.images?.length
}));

export const demoComments: CommunityComment[] = getMockFreeComments(1, 1)
    .items.slice(0, 3)
    .map((comment, index) => ({
        id: String(comment.id),
        author: comment.author,
        content: comment.content,
        depth: comment.depth,
        createdAt: ago(24 - index * 6),
        likes: 12 - index * 3,
        isAuthor: index === 1
    }));
