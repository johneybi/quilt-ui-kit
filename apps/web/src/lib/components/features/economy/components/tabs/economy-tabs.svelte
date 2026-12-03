<script lang="ts">
    import type { EconomyTabId } from '$lib/api/types.js';
    import { PillTabs } from '$lib/components/ui/pill-tabs';

    type Props = {
        activeTab: EconomyTabId;
        onTabChange: (tabId: EconomyTabId) => void;
    };

    let { activeTab = $bindable(), onTabChange }: Props = $props();

    const tabs: { id: EconomyTabId; label: string }[] = [
        { id: 'economy', label: '구매' },
        { id: 'qa', label: 'Q&A' },
        { id: 'free', label: '자유게시판' },
        { id: 'ratings', label: '평점' }
    ];

    function handleTabClick(tabId: EconomyTabId) {
        activeTab = tabId;
        onTabChange(tabId);
    }
</script>

<PillTabs items={tabs} bind:value={activeTab} label="알뜰구매 분류" onchange={handleTabClick} />
