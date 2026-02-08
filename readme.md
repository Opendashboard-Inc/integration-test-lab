pnpm --filter @opendashboard-inc/integration-testing-ui  run dev
pnpm --filter @opendashboard-inc/integration-testing-api run dev

Any change in core or core-api requires rebuilding them, so run the following command:

```bash
pnpm --filter @opendashboard-inc/core run build
pnpm --filter @opendashboard-inc/core-api run build
```
You might need to delete .js and .d.ts files in the src directory of the core and core-api packages to ensure that the build process works correctly.

To configure the GitHub token for pnpm, you can use the following command: First generate a personal access token with the `read:packages` scope. Then, run the following command in your terminal:

```bash
echo "//npm.pkg.github.com/:_authToken=${{ secrets.GH_TOKEN }}" > ~/.npmrc
```
This will create a `.npmrc` file in your home directory with the necessary authentication token for accessing GitHub packages. Make sure to replace `${{ secrets.GH_TOKEN }}` with your actual GitHub token.
