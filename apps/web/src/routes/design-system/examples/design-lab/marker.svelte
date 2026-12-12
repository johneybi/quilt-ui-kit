<script lang="ts">
    let { color, variant = 0 }: { color: string; variant?: number } = $props();
</script>

<span
    data-marker
    aria-hidden="true"
    style:--marker={color}
    class:square={variant === 1}
    class:line={variant === 2}
></span>

<style>
    span {
        display: inline-block;
        flex: none;
        width: 10px;
        height: 10px;
        background: var(--marker);
        border-radius: 50%;
    }
    .square {
        border-radius: 2px;
    }
    .line {
        border-radius: 2px;
        width: 18px;
        height: 4px;
    }
</style>
