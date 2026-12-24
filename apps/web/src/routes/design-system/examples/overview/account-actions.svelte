<script lang="ts">
    import { resolve } from '$app/paths';
    import { Popover } from 'bits-ui';
    import Bell from '@lucide/svelte/icons/bell';
    import { theme, setTheme } from '$lib/stores/theme.svelte';
    import { Avatar } from '$lib/components/ui/avatar';
    import portrait from '$lib/assets/operator.jpg';

    let { notifications }: { notifications: string[] } = $props();
    let read = $state(false);
    const panel =
        'bg-popover text-popover-foreground border-border z-20 grid w-60 gap-3 rounded-2xl border p-5 text-sm shadow-lg';
</script>

<Popover.Root
    onOpenChange={(open) => {
        if (open) read = true;
    }}
>
    <Popover.Trigger
        aria-label="알림"
        class="hover:bg-muted relative grid size-11 place-items-center rounded-full"
    >
        <Bell class="size-[21px]" strokeWidth={1.6} />
        {#if !read && notifications.length}
            <span
                class="bg-(--series) ring-background absolute right-2 top-2 size-2 rounded-full ring-2"
                ><span class="sr-only">새 알림</span></span
            >
        {/if}
    </Popover.Trigger>
    <Popover.Content align="end" sideOffset={10} class={panel}>
        <strong class="text-base">최근 알림</strong>
        {#each notifications as notice (notice)}<p>{notice}</p>{:else}<p>
                새 알림이 없어요.
            </p>{/each}
    </Popover.Content>
</Popover.Root>
<Popover.Root>
    <Popover.Trigger aria-label="계정 메뉴" class="grid size-11 place-items-center rounded-full">
        <Avatar src={portrait} name="김지연" class="size-8 md:size-9" />
    </Popover.Trigger>
    <Popover.Content align="end" sideOffset={10} class={panel}>
        <strong class="text-base">김지연 · 스토어 운영자</strong>
        <label class="flex items-center justify-between"
            >테마
            <select
                value={theme.preference}
                onchange={(event) => {
                    const value = event.currentTarget.value;
                    if (value === 'light' || value === 'dark' || value === 'system')
                        setTheme(value);
                }}
                class="bg-background border-border rounded-lg py-1 text-sm"
            >
                <option value="system">시스템</option><option value="light">라이트</option><option
                    value="dark">다크</option
                >
            </select>
        </label>
        <a class="text-info font-semibold" href={resolve('/design-system') + '#examples'}
            >디자인시스템으로 돌아가기</a
        >
    </Popover.Content>
</Popover.Root>
