<script lang="ts">
    import type { RecommendedPeriod } from '$lib/api/types.js';
    import { PillTabs } from '$lib/components/ui/pill-tabs';
    import { getCurrentTabVisibility } from '../../utils/index.js';

    let {
        activeTab = $bindable(),
        onTabChange
    }: {
        activeTab: RecommendedPeriod;
        onTabChange: (tabId: RecommendedPeriod) => void;
    } = $props();

    const { show1H, show3H } = getCurrentTabVisibility();

    const tabs: { id: RecommendedPeriod; label: string; hidden?: boolean }[] = [
        { id: '1h', label: '1시간', hidden: !show1H },
        { id: '3h', label: '3시간', hidden: !show3H },
        { id: '6h', label: '6시간' },
        { id: '12h', label: '12시간' },
        { id: '24h', label: '24시간' },
        { id: '48h', label: '48시간' }
    ];

    function handleClick(tabId: RecommendedPeriod) {
        activeTab = tabId;
        onTabChange(tabId);
    }
</script>

<PillTabs items={tabs} bind:value={activeTab} label="추천 글 기간" onchange={handleClick} />
