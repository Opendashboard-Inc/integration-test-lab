import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
    plugins: [react()],
    optimizeDeps: {
        include: [],
    },
    dev: {},
    build: {
        outDir: './dist',
        emptyOutDir: true, // optional, clears the folder before building,
        rollupOptions: {
            external: ["react/jsx-runtime", "react/jsx-dev-runtime", "@opendashboard-inc/integration-core-ui/dist/fieldRendererProvider", "@opendashboard-inc/integration-core-ui/dist/fieldList"],
        }
    },
    resolve: {
        alias: {
            '@opendashboard-inc/integration-core': path.resolve(__dirname, '../core/src'),
            '@opendashboard-inc/integration-core-ui': path.resolve(__dirname, '../core-ui/src'),
        },
    },
});
