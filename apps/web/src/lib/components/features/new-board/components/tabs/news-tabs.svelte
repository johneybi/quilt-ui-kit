<script lang="ts">
    import type { NewsTabId } from '$lib/api/types.js';
    import { PillTabs } from '$lib/components/ui/pill-tabs';

    type Props = {
        activeTab: NewsTabId;
        onTabChange: (tabId: NewsTabId) => void;
    };

    let { activeTab = $bindable(), onTabChange }: Props = $props();

    const tabs: { id: NewsTabId; label: string }[] = [
        { id: 'new', label: '소식' },
        { id: 'tip', label: '정보' },
        { id: 'review', label: '사용기' },
        { id: 'notice', label: '공지' }
    ];

    function handleTabClick(tabId: NewsTabId) {
        activeTab = tabId;
        onTabChange(tabId);
    }
</script>

<PillTabs items={tabs} bind:value={activeTab} label="새로운 소식 분류" onchange={handleTabClick} />
