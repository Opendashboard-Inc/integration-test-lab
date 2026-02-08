// checkIntegrationNames.ts
import * as fs from 'fs';
import * as path from 'path';
import {pathToFileURL} from 'url';

const integrationDir = '././integration';

function getPackageJSON(packageJsonPath: string): any {
    return JSON.parse(fs.readFileSync(packageJsonPath, 'utf-8'));
}

async function getDefaultExport(indexTsPath: string): Promise<any> {
    const fileUrl = pathToFileURL(indexTsPath).href;
    const module = await import(fileUrl);
    const integration = module?.default;

    if (!integration || typeof integration !== 'object' || !integration.name) {
        return {};
    }

    return integration;
}

async function checkIntegrations() {
    const folders = fs.readdirSync(integrationDir).filter(folder =>
        fs.statSync(path.join(integrationDir, folder)).isDirectory()
    );

    let hasError = false;
    let hasNoImage = false;

    for (const folder of folders) {
        const packageJsonPath = path.join(integrationDir, folder, 'package.json');
        const indexTsPath = path.join(integrationDir, folder, 'index.ts');

        if (folder.includes('ignored')) {
            console.log(`🚫 Skipping check: folder name contains "ignored"`);
            continue;
        }

        if (fs.existsSync(packageJsonPath) && fs.existsSync(indexTsPath)) {
            const packageJSON = getPackageJSON(packageJsonPath);
            const packageName = packageJSON.name;
            // const packageBuildScript = packageJSON.scripts?.build

            // const expectedBuildScriptEnd = `--out-dir ../../dist/integration/${packageName}`;

            const defaultExport = await getDefaultExport(indexTsPath);
            const defaultExportName = `@opendashboard-inc/integration-${defaultExport.name}`
            const icon = defaultExport.icon

            if (packageName !== defaultExportName) {
                console.error(`❌ Discrepancy found in folder: /${folder}`, {folder, packageName, defaultExportName});
                hasError = true;
            }
            // if (packageBuildScript && !packageBuildScript.endsWith(expectedBuildScriptEnd)) {
            //     console.error(`❌ Build script mismatch in package.json for folder: /${folder}`, {folder, packageName, packageBuildScript});
            //     hasError = true;
            // }
            if (!icon) {
                console.warn(`⚠️ Missing icon in folder: /${folder}`, {folder, packageName, defaultExportName});
                hasNoImage = true;
            }
        } else {
            console.error(`Missing package.json or index.ts in folder: ${folder}`);
            hasError = true;
        }
    }

    if (hasNoImage) {
        console.warn(`❌ Some integrations are missing icons. Please add an icon to each integration.`);
    }

    if (hasError) {
        process.exit(1);
    } else {
        console.log('All names correspond correctly.');
    }
}

checkIntegrations().then();