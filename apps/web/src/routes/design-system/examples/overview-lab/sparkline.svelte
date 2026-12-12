<script lang="ts">
    let {
        values,
        color = 'var(--lab-accent)',
        width = 76,
        height = 26
    }: {
        values: number[];
        color?: string;
        width?: number;
        height?: number;
    } = $props();

    const geometry = $derived.by(() => {
        if (values.length < 2) {
            return { d: '', lastX: width / 2, lastY: height / 2 };
        }
        const padY = 4;
        const min = Math.min(...values);
        const max = Math.max(...values);
        const span = Math.max(1, max - min);
        const pts = values.map((v, i) => [
            (i / (values.length - 1)) * (width - 8) + 4,
            height - padY - ((v - min) / span) * (height - padY * 2)
        ]);

        let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
        for (let i = 0; i < pts.length - 1; i++) {
            const mx = ((pts[i][0] + pts[i + 1][0]) / 2).toFixed(1);
            d += ` Q${pts[i][0].toFixed(1)},${pts[i][1].toFixed(1)} ${mx},${((pts[i][1] + pts[i + 1][1]) / 2).toFixed(1)}`;
        }
        const end = pts[pts.length - 1];
        d += ` T${end[0].toFixed(1)},${end[1].toFixed(1)}`;
        return { d, lastX: end[0], lastY: end[1] };
    });
</script>

<svg
    {width}
    {height}
    viewBox="0 0 {width} {height}"
    class="shrink-0 overflow-visible"
    aria-hidden="true"
>
    {#if geometry.d}
        <path
            d={geometry.d}
            fill="none"
            stroke={color}
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            pathLength="100"
            class="spark-path"
        />
        <circle cx={geometry.lastX} cy={geometry.lastY} r="2.8" fill={color} />
    {/if}
</svg>

<style>
    .spark-path {
        stroke-dasharray: 100;
        stroke-dashoffset: 0;
        animation: lab-spark-draw 850ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    @keyframes lab-spark-draw {
        from {
            stroke-dashoffset: 100;
        }
        to {
            stroke-dashoffset: 0;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .spark-path {
            animation: none;
        }
    }
</style>
