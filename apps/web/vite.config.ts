import tailwindcss from '@tailwindcss/vite';
import adapter from '@sveltejs/adapter-node';
import staticAdapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { sveltekit } from '@sveltejs/kit/vite';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

export default defineConfig({
    plugins: [
        tailwindcss(),
        sveltekit({
            alias: { $lib: 'src/lib' },
            adapter:
                process.env.QUILT_PAGES === 'true'
                    ? staticAdapter({
                          pages: 'build/pages',
                          assets: 'build/pages',
                          fallback: '404.html'
                      })
                    : adapter({ out: 'build', precompress: true, envPrefix: 'PUBLIC_' }),
            ...(process.env.QUILT_PAGES === 'true'
                ? {
                      paths: { base: '/quilt-ui-kit' },
                      prerender: {
                          entries: [
                              '/',
                              '/design-system',
                              '/design-system/examples/overview',
                              '/design-system/examples/overview-lab',
                              '/design-system/examples/design-lab',
                              '/free',
                              ...Array.from(
                                  { length: 100 },
                                  (_, i): `/free/${number}` => `/free/${i + 1}`
                              )
                          ] satisfies (`/${string}` | '*')[]
                      }
                  }
                : {}),
            preprocess: vitePreprocess(),
            compilerOptions: { runes: true }
        })
    ],
    test: {
        expect: { requireAssertions: true },
        projects: [
            {
                extends: './vite.config.ts',
                test: {
                    name: 'client',
                    browser: {
                        enabled: true,
                        provider: playwright(),
                        instances: [{ browser: 'chromium' }]
                    },
                    include: ['src/**/*.svelte.{test,spec}.{js,ts}'],
                    exclude: ['src/lib/server/**']
                }
            },
            {
                extends: './vite.config.ts',
                test: {
                    name: 'server',
                    environment: 'node',
                    include: ['src/**/*.{test,spec}.{js,ts}'],
                    exclude: ['src/**/*.svelte.{test,spec}.{js,ts}']
                }
            }
        ]
    }
});
