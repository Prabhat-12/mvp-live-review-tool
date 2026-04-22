// Build-time global injected by vite.config.ts via the `define` option.
// Value comes from Netlify's process.env.BRANCH (the git branch name) at
// build time. Empty string when running locally or in the test environment.
declare const __NETLIFY_BRANCH__: string;
