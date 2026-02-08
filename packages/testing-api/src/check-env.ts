#!/usr/bin/env tsx

import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import {getIntegrationKey, getIntegrationVar, loadIntegration} from '@opendashboard-inc/integration-core-api';

// Load local .env if exists
dotenv.config();

const args = process.argv.slice(2);
const integrationsPath = args.find((arg) => !arg.startsWith('--')) || '../../integration';

console.log({args: process.argv})

if (args.includes('--help')) {
    console.log(`Usage: pnpm --filter testing-api run check-env -- <integrations_folder_path>`);
    process.exit(0);
}

if (!integrationsPath) {
    console.error('❌ Please provide the integrations folder path.');
    process.exit(1);
}

async function main() {
    const integrationsDir = path.resolve(integrationsPath);
    const entries = fs.readdirSync(integrationsDir, {withFileTypes: true});

    console.log({integrationsDir, entries})

    const integrations = entries
        .filter((entry) => entry.isDirectory())
        .map((entry) => ({
            name: entry.name,
            path: path.join(integrationsDir, entry.name, 'index.ts'),
        }));

    let hasError = false;

    for (const intg of integrations) {
        try {
            const definition = await loadIntegration(intg.path);
            if (definition?.auth?.type === 'oauth2') {
                const missing: string[] = [];

                if (!getIntegrationVar(definition.name, 'CLIENT_ID')) missing.push(getIntegrationKey(definition.name, 'CLIENT_ID'));
                if (!getIntegrationVar(definition.name, 'CLIENT_SECRET')) missing.push(getIntegrationKey(definition.name, 'CLIENT_SECRET'));

                if (missing.length) {
                    hasError = true;
                    console.error(`❌ Missing env vars for ${definition.displayName}: ${missing.join(', ')}`);
                } else {
                    console.log(`✅ ${definition.displayName}: env vars are set`);
                }
            }
        } catch (err: any) {
            hasError = true;
            console.error(`❌ Failed to load integration at ${intg.path}:`, err.message);
        }
    }

    if (hasError) {
        process.exit(1);
    } else {
        console.log('\n🎉 All required environment variables are set!');
    }
}

main();
