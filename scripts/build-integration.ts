import * as fs from 'fs';
import * as path from 'path';
import {build} from 'tsup';

(async () => {
    const currentDir = process.cwd();
    const rootDir = path.resolve(__dirname, '..');
    const packageJsonPath = path.join(currentDir, 'package.json');
    const rootPackageJsonPath = path.join(rootDir, 'package.json');


    // 1. Load local and root package.json
    if (currentDir.includes('ignored')) {
        console.log(`🚫 Skipping build: folder name contains "ignored"`);
        process.exit(0);
    }
    console.log(`🔍 Current directory: ${currentDir}`);
    // 1. Load local and root package.json
    if (!fs.existsSync(packageJsonPath)) {
        console.error(`❌ No package.json found in ${currentDir}`);
        process.exit(1);
    }

    const pkg = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
    const rootPkg = JSON.parse(fs.readFileSync(rootPackageJsonPath, 'utf8'));

    const match = pkg.name?.match(/^@[^/]+\/integration-(.+)$/);
    if (!match) {
        console.error(`❌ Package name "${pkg.name}" does not match "@opendashboard-inc/integration-{name}"`);
        process.exit(1);
    }
    const integrationName = match[1];
    const outDir = path.join(rootDir, 'dist', 'integration', integrationName);

// 2. Resolve workspace:* dependencies into peerDependencies
    const allRootDeps = {
        "@opendashboard-inc/integration-core": "^1.0.0",
        "@opendashboard-inc/integration-core-api": "^1.0.0",
        ...(rootPkg.dependencies || {}),
        ...(rootPkg.devDependencies || {}),
        ...(rootPkg.peerDependencies || {}),
    };

    const peerDependencies: Record<string, string> = {};
    const externals: string[] = [];

    for (const [dep, version] of Object.entries(pkg.dependencies || {})) {
        if (String(version).startsWith('workspace:')) {
            const resolvedVersion = allRootDeps[dep];
            if (resolvedVersion) {
                peerDependencies[dep] = resolvedVersion;
                externals.push(dep);
            } else {
                console.warn(`⚠️ Could not resolve version for ${dep}`);
            }
        } else {
            peerDependencies[dep] = String(version);
            externals.push(dep);
        }
    }

    console.log(`📦 Building ${pkg.name}`);
    console.log(`📂 Output: ${outDir}`);
    console.log(`📦 External deps: ${externals.join(', ')}`);

    const noExternal = Object.keys(pkg.dependencies || []).filter(dep => dep !== 'isolated-vm');

// 3. Build with tsup
    await build({
        entry: ['index.ts'],
        outDir,
        format: ['esm', 'cjs'],
        dts: true,
        clean: true,
        // external: externals,
        external: ['isolated-vm'],
        splitting: false,
        tsconfig: 'tsconfig.build.json',
        noExternal,
    });

// 4. Generate package.json
    const minimalPackage = {
        name: pkg.name,
        version: pkg.version,
        type: pkg.type || 'commonjs',
        main: 'index.js',
        module: 'index.mjs',
        types: 'index.d.ts',
        exports: {
            '.': {
                import: './index.mjs',
                require: './index.js',
                types: './index.d.ts',
            },
            './*': {
                import: './*.mjs',
                require: './*.js',
                types: './*.d.ts',
            },
            './**/*': {
                import: './**/*.mjs',
                require: './**/*.js',
                types: './**/*.d.ts',
            },
        },
        dependencies: {},
        // peerDependencies,
        peerDependencies: {},
    };

    fs.writeFileSync(
        path.join(outDir, 'package.json'),
        JSON.stringify(minimalPackage, null, 2)
    );

    console.log(`✅ package.json generated at ${path.relative(process.cwd(), path.join(outDir, 'package.json'))}`);
})();