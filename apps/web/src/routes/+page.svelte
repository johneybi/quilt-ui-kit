<script lang="ts">
    import { onMount } from 'svelte';
    import { goto } from '$app/navigation';
    import { resolve } from '$app/paths';
    import { RecommendedPosts } from '$lib/components/features/recommended';
    import { NewBoard } from '$lib/components/features/new-board';
    import { EconomyTabs } from '$lib/components/features/economy';
    import { GalleryGrid } from '$lib/components/features/gallery';
    import { GroupTabs } from '$lib/components/features/group';
    onMount(() => {
        if (import.meta.env.MODE === 'pages')
            void goto(resolve('/design-system'), { replace: true });
    });
</script>

{#if import.meta.env.MODE === 'pages'}
    <a href={resolve('/design-system')}>Quilt 디자인시스템 열기</a>
{:else}
    <div class="space-y-4">
        <RecommendedPosts />

        <!-- 새로운 소식 & 알뜰구매 (2열 그리드) -->
        <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <NewBoard />
            <EconomyTabs />
        </div>

        <!-- 갤러리 -->
        <GalleryGrid />

        <!-- 소모임 추천글 -->
        <GroupTabs />
    </div>
{/if}
