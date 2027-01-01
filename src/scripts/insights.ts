// Vercel Web Analytics and Speed Insights, without cookies. Only builds on Vercel have this script, see layouts/Base.astro.
// Vercel gives every project its own address for the two files and passes it in these variables.
import { inject } from '@vercel/analytics';
import { injectSpeedInsights } from '@vercel/speed-insights';

const basePath: string | undefined = import.meta.env.PUBLIC_VERCEL_OBSERVABILITY_BASEPATH;
const config: string | undefined = import.meta.env.PUBLIC_VERCEL_OBSERVABILITY_CLIENT_CONFIG;
inject({ basePath, framework: 'astro' }, config);
injectSpeedInsights({ basePath, framework: 'astro', route: location.pathname }, config);
