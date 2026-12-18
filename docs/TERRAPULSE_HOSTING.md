# Render deployment — preparation only

This is a hobby preview configuration, not a hardened public deployment. Do not deploy until the security and third-party data reviews are complete. The launch script refuses to start while TERRAPULSE_HOSTING_APPROVED is 0 (the Blueprint default). Do not enable it merely to work around a failed deployment.

## Architecture

Render builds the Vue/Vite frontend once and runs Vite preview with the upstream Node middleware. The upstream OpenSky, ADS-B, weather and wind plugins register preview middleware. Keep the browser and proxy at one origin; do not separately deploy the static build to Pages unless the API architecture is redesigned. Render's exact assigned hostname is allowed at runtime, not a wildcard. The service uses no configured provider keys; do not add credentials. Some forwarded requests can be refused by upstream security policy: do not disable the checks to fix a 403.

## After approval in later stages

1. Sign in to https://dashboard.render.com/ with GitHub.
2. Use New > Blueprint and connect haccodegilim/gods-eye-view, branch main, root render.yaml.
3. Review Free plan, Frankfurt region and the build/start commands. No database or paid resources are requested.
4. Deploy only after the approval guard has been intentionally resolved in code following review.
5. Check build and runtime logs, and verify the assigned HTTPS URL, proxy responses, credits and Safari install. Keep auto-deploy off until tests pass.

Free plan: 512 MB RAM, 750 shared instance hours/month and idle sleep after 15 minutes. Cold starts, upstream limits and memory failures are possible. The filesystem is ephemeral. Check actual build limits and usage in Render; do not upgrade or add billing automatically.

## Troubleshooting

- Build failure: inspect npm ci, doctor and build logs; do not bypass errors.
- Memory failure: investigate server caches and provider workload before selecting another platform.
- 403: inspect exact hostname and original upstream proxy/security rules; never set wildcard host or blanket proxy trust.
- 503 / offline: check sleep, upstream availability and service status; no live data is cached by the PWA.
