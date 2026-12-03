import {
    getMockFreeComments,
    getMockFreePost,
    getMockFreePosts,
    getMockIndexWidgets,
    getMockMenus
} from './mock-data';
import type { RecommendedData, RecommendedPeriod, RecommendedSection } from './types';

export type * from './types';

function recommendations(period: RecommendedPeriod): RecommendedData {
    const hours = Number.parseInt(period, 10);
    const posts = getMockFreePosts(1, Math.ceil(hours / 2))
        .items.sort((left, right) => right.likes - left.likes)
        .slice(0, 8)
        .map((post) => ({
            id: Number(post.id),
            title: post.title,
            board: 'free',
            board_name: '자유게시판',
            url: `/free/${post.id}`,
            recommend_count: post.likes,
            comment_count: post.comments_count,
            view_count: post.views,
            author: post.author,
            created_at: post.created_at
        }));

    function section(id: string, name: string, items: typeof posts = []): RecommendedSection {
        return { id, name, group_id: id, count: items.length, posts: items };
    }

    return {
        generated_at: new Date().toISOString(),
        period,
        period_hours: hours,
        sections: {
            community: section('community', '커뮤니티', posts),
            group: section('group', '소모임'),
            info: section('info', '정보')
        }
    };
}

export const apiClient = {
    getFreePosts: getMockFreePosts,
    getFreePost: getMockFreePost,
    getFreeComments: () => getMockFreeComments(),
    getIndexWidgets: getMockIndexWidgets,
    getMenus: getMockMenus,
    getRecommendedPostsWithAI: recommendations
};
