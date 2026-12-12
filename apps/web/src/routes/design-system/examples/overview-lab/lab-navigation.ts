import LayoutDashboard from '@lucide/svelte/icons/layout-dashboard';
import MessagesSquare from '@lucide/svelte/icons/messages-square';
import Blocks from '@lucide/svelte/icons/blocks';
import Chart from '@lucide/svelte/icons/chart-no-axes-combined';
import ShoppingBag from '@lucide/svelte/icons/shopping-bag';
import Users from '@lucide/svelte/icons/users';
import Wallet from '@lucide/svelte/icons/wallet';
import ListChecks from '@lucide/svelte/icons/list-checks';
import List from '@lucide/svelte/icons/list';
import Flame from '@lucide/svelte/icons/flame';
import MessageCircle from '@lucide/svelte/icons/message-circle';
import Palette from '@lucide/svelte/icons/palette';
import PanelsTopLeft from '@lucide/svelte/icons/panels-top-left';
import { navViews } from './lab-data';

const storeIcons = { overview: Chart, orders: ShoppingBag, customers: Users, settlement: Wallet };

export const sections = [
    {
        label: '대시보드',
        icon: LayoutDashboard,
        title: '스토어 관리',
        items: [
            ...navViews.map((item) => ({ ...item, icon: storeIcons[item.key] })),
            { key: 'tasks', label: '처리할 일', icon: ListChecks }
        ]
    },
    {
        label: '커뮤니티',
        icon: MessagesSquare,
        title: '게시판',
        items: [
            { key: 'latest', label: '최신 글', icon: List },
            { key: 'popular', label: '인기 글', icon: Flame },
            { key: 'discussed', label: '댓글 많은 글', icon: MessageCircle }
        ]
    },
    {
        label: '디자인 시스템',
        icon: Blocks,
        title: '스타일과 패턴',
        items: [
            { key: 'colors', label: '색상 토큰', icon: Palette },
            { key: 'themes', label: '테마 비교', icon: PanelsTopLeft },
            { key: 'comments', label: '댓글과 답글', icon: MessagesSquare }
        ]
    }
] as const;

export const allViews = sections.flatMap((group) => [...group.items]);

export type LabView = (typeof sections)[number]['items'][number]['key'];

export function viewHref(view: LabView) {
    return '?variant=quilt&view=' + view;
}
