<script lang="ts">
    import type { GroupTabId } from '$lib/api/types.js';
    import { PillTabs } from '$lib/components/ui/pill-tabs';

    type Props = {
        activeTab: GroupTabId;
        onTabChange: (tabId: GroupTabId) => void;
    };

    let { activeTab = $bindable(), onTabChange }: Props = $props();

    const tabs: { id: GroupTabId; label: string }[] = [
        { id: 'all', label: '전체글' },
        { id: '24h', label: '24시간' },
        { id: 'week', label: '주간' },
        { id: 'month', label: '이번 달' }
    ];

    function handleTabClick(tabId: GroupTabId) {
        activeTab = tabId;
        onTabChange(tabId);
    }
</script>

<PillTabs items={tabs} bind:value={activeTab} label="소모임 기간" onchange={handleTabClick} />
