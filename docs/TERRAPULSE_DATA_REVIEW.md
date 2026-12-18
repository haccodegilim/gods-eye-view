# TerraPulse hosted data review

Scope: password-protected personal, non-commercial preview. No advertising, paid access, public redistribution service, bulk harvesting, or safety-critical use. The upstream MIT code licence does not grant rights to third-party datasets. Preserve the original attribution UI and the legal notices at /legal/LICENSE and /legal/DATA_SOURCES.md.

| Source | Decision and basis |
| --- | --- |
| USGS earthquakes | Enabled; US-government public-domain data with source credit. https://www.usgs.gov/information-policies-and-instructions/copyrights-and-credits |
| CelesTrak | Enabled on demand, documented core groups only; no classified amateur feed or bulk active catalog. Existing GP cache six hours, SATCAT 24 hours. Hosted mode stops new upstream fetches after a failure until the operator investigates and restarts. Ephemeral Render storage means cold starts lose disk cache; avoid unnecessary restarts. https://celestrak.org/usage-policy.php |
| NOAA nowCOAST weather, lightning density and GFS | Enabled subject to source notices and the derived-product limits (no raw Vaisala data). https://oceanservice.noaa.gov/disclaimer.html |
| ECMWF open-data wind | CC BY 4.0 and ECMWF terms; keep prescribed credit/disclaimer. https://www.ecmwf.int/en/forecasts/datasets/open-data |
| Esri imagery and map/place services | Conditional personal/non-commercial preview only; retain map credits, no offline export, no bulk download. Terms for third-party apps may require an account/authorization. Confirm before broader use; no commercial clearance is asserted. https://www.esri.com/en-us/legal/terms/web-site-service |
| OpenSky and ADS-B fallback | Disabled for hosted preview pending written OpenSky operational-use licence or a separately reviewed licensed replacement. https://opensky-network.org/about/terms-of-use |
| adsbdb, news, CCTV, ALPR, GhostMaps, amateur classified orbits, military feeds, voice, data library, Open-Meteo air quality | Not allowed hosted layers/proxies; source terms, privacy, permission or credential review required before enabling. |
| TeleGeography cable GeoJSON and Bhote Koshi event | Upstream bundled CC BY-NC-SA 3.0 and CC BY-NC 4.0 respectively. Layers disabled in hosted preview, named cable geometry assets and public event folder excluded from deployment where present. Original source repository and notices retained, and compiled derived coordinates or other bundled data may remain; not a commercial-clean build. |
| Other bundled geography and visual assets | Retain upstream attribution and licence carve-outs; no blanket MIT relicensing. |

Implementation: separate hosted provider set and explicit API path allowlist; hosted catalog exposes only the reviewed sources and marks other layers unavailable, including when a layer restore is requested. This is not an exhaustive browser egress firewall or removal of every original feature or data byte: built-in map/search/context tools and some bundled metadata may still exist. Do not treat this preview as a public or commercial release. No source keys are needed for the configured proxies; third-party availability and terms still apply.

Deployment checks: selected tests must pass on Render before building, then verify real HTTPS auth (including assets and service worker), allowed and denied endpoints, map credits, memory, PWA install, and upstream status. No full build/live check has been performed by the GitHub integration. Do not disable auth or provider protections to fix errors.
