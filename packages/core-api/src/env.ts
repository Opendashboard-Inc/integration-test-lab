import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';

const loadedPaths = new Set<string>();
let namespace = 'OPENDB_INTEGRATION';


/**
 * Loads the .env file from the project root (caller’s root).
 */
export function loadEnv() {
    const envPath = path.resolve(process.cwd(), '.env');
    if (!loadedPaths.has(envPath) && fs.existsSync(envPath)) {
        dotenv.config({path: envPath});
        loadedPaths.add(envPath);
    }
}


// Brand name normalization map with direct and wildcard mappings
const brandNameMap: Record<string, string> = {
    // Direct mappings
    'gmail': 'google',
    'youtube': 'google',
    'instagram': 'facebook',
    'whatsapp': 'facebook',
    'outlook': 'microsoft',
    'onedrive': 'microsoft',
    'sharepoint': 'microsoft',

    // Wildcard mappings
    'google-*': 'google',
    'facebook-*': 'facebook',
    'microsoft-*': 'microsoft'
};

/**
 * Get a namespaced env variable resolved key like OPENDASHBOARD_GOOGLE_CLIENT_ID
 */
export function getIntegrationKey(name: string, key: string): string {
    const lowercaseName = name.toLowerCase();

    // Try direct match first
    let normalizedName = brandNameMap[lowercaseName];

    // If no direct match, try wildcard patterns
    if (!normalizedName) {
        for (const [pattern, brand] of Object.entries(brandNameMap)) {
            if (pattern.endsWith('-*')) {
                const prefix = pattern.replace('-*', '-');
                if (lowercaseName.startsWith(prefix)) {
                    normalizedName = brand;
                    break;
                }
            }
        }
    }

    // Use original name if no mapping found
    normalizedName = normalizedName || name;

    const keyFinal = `${normalizedName}_${key}`.toUpperCase().replace(/[^A-Z0-9_]/g, '_');
    return `${namespace}_${keyFinal}`;
}

/**
 * Get a namespaced env variable like OPENDASHBOARD_GOOGLE_CLIENT_ID
 */
export function getIntegrationVar(name: string, key: string): string {
    loadEnv(); // ensure .env is loaded once
    return process.env[getIntegrationKey(name, key)] || '';
}
