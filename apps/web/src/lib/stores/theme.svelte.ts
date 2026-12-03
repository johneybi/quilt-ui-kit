const browser = typeof window !== 'undefined';

export type ThemePreference = 'light' | 'dark' | 'system';

export const theme = $state({ preference: 'system' as ThemePreference, dark: false });

function applyTheme() {
    if (!browser) return;
    theme.dark =
        theme.preference === 'dark' ||
        (theme.preference === 'system' &&
            window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', theme.dark);
    document.documentElement.style.colorScheme = theme.dark ? 'dark' : 'light';
}

export function setTheme(preference: ThemePreference) {
    theme.preference = preference;
    applyTheme();
    if (browser) {
        try {
            localStorage.setItem('quilt-theme', preference);
        } catch {
            /* 저장소 제한 허용 */
        }
    }
}

export function initTheme() {
    if (!browser) return;
    try {
        const saved = localStorage.getItem('quilt-theme');
        if (saved === 'light' || saved === 'dark' || saved === 'system') theme.preference = saved;
    } catch {
        /* 시스템 테마를 사용합니다. */
    }
    applyTheme();
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const update = () => applyTheme();
    media.addEventListener('change', update);
    const sync = (event: StorageEvent) => {
        if (event.key !== 'quilt-theme') return;
        const value = event.newValue;
        theme.preference = value === 'light' || value === 'dark' ? value : 'system';
        applyTheme();
    };
    window.addEventListener('storage', sync);
    return () => {
        media.removeEventListener('change', update);
        window.removeEventListener('storage', sync);
    };
}
