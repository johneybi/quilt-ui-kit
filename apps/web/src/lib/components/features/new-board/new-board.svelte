<script lang="ts">
    import { onMount } from 'svelte';
    import type { NewsTabId, NewsPost } from '$lib/api/types.js';
    import { Card, CardHeader, CardContent } from '$lib/components/ui/card';
    import Newspaper from '@lucide/svelte/icons/newspaper';
    import { WidgetHeading } from '$lib/components/ui/widget-heading';
    import { NewsTabs } from './components/tabs';
    import { SimplePostList } from './components/post-list';
    import { apiClient } from '$lib/api';

    let activeTab = $state<NewsTabId>('new');
    let data = $state<NewsPost[] | null>(null);
    let loading = $state(true);
    let error = $state<string | null>(null);

    // 탭별 포스트 필터링
    const currentPosts = $derived(data ? data.filter((post) => post.tab === activeTab) : []);

    async function loadData() {
        loading = true;
        error = null;
        try {
            const widgetsData = await apiClient.getIndexWidgets();
            data = widgetsData.news_tabs;
        } catch (err) {
            error = err instanceof Error ? err.message : '데이터 로드 실패';
            console.error('새로운 소식 로드 실패:', err);
        } finally {
            loading = false;
        }
    }

    function handleTabChange(tabId: NewsTabId) {
        activeTab = tabId;
    }

    onMount(() => {
        loadData();
    });
</script>

<Card class="gap-0">
    <CardHeader
        class="flex flex-row flex-wrap items-center justify-between gap-2 space-y-0 px-4 py-2.5 md:flex-nowrap md:gap-1.5"
    >
        <WidgetHeading title="새로운 소식" icon={Newspaper} tone="blue" />
        <NewsTabs bind:activeTab onTabChange={handleTabChange} />
    </CardHeader>

    <CardContent class="px-4">
        {#if loading}
            <div class="flex items-center justify-center py-8">
                <div class="text-muted-foreground text-sm">로딩 중...</div>
            </div>
        {:else if error}
            <div class="flex items-center justify-center py-8">
                <div class="text-center">
                    <p class="text-sm text-red-600 dark:text-red-400">{error}</p>
                </div>
            </div>
        {:else if data}
            <SimplePostList posts={currentPosts} />
        {/if}
    </CardContent>
</Card>
