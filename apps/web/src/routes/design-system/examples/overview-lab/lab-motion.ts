import { gsap } from 'gsap';

export function playEntrance(bar: HTMLElement, shell: HTMLElement, initial: boolean) {
    const motion = gsap.context(() => {
        const timeline = gsap.timeline({
            defaults: { ease: 'expo.out', duration: 0.55, clearProps: 'transform,opacity' }
        });
        if (initial) {
            timeline
                .from(
                    bar.querySelector('.brand a img:first-child'),
                    { scale: 0.5, rotation: -60, opacity: 0, duration: 0.6 },
                    0
                )
                .from(bar.querySelector('.brand a img:last-child'), { x: -10, opacity: 0 }, 0.08)
                .from(
                    bar.querySelectorAll('.sections a, .actions'),
                    { y: -8, opacity: 0, stagger: 0.045 },
                    0.08
                )
                .from(
                    shell.querySelectorAll('aside .side-title, aside a'),
                    { x: -12, opacity: 0, stagger: 0.04 },
                    0.12
                )
                .from(
                    shell.querySelector('main'),
                    { y: 22, scale: 0.99, opacity: 0, duration: 0.8 },
                    0.04
                );
        }

        const cards = shell.querySelectorAll('[data-motion-card]');
        const start = initial ? 0.18 : 0;
        const blocks = cards.length
            ? shell.querySelectorAll('.lab-heading, [data-motion-card]')
            : shell.querySelectorAll('.content > *');
        if (blocks.length) {
            timeline.from(
                blocks,
                {
                    opacity: 0,
                    y: initial ? 22 : 12,
                    duration: initial ? 0.7 : 0.46,
                    stagger: initial ? 0.065 : 0.04
                },
                start
            );
        }

        const rows = shell.querySelectorAll(
            '.metrics button, .tasks li, [data-slot="post-list"] li'
        );
        if (rows.length) {
            timeline.from(
                Array.from(rows).slice(0, 10),
                {
                    opacity: 0,
                    y: 10,
                    stagger: 0.032,
                    duration: 0.46,
                    ease: 'power3.out'
                },
                start + 0.1
            );
        }
    });
    return () => motion.revert();
}
