// Only these hosted API paths are reachable, even if middleware is added later.
export function isHostedApiAllowed(path) {
  return /^\/api\/(?:celestrak(?:-satcat)?\/(?:stations|visual|gps-ops|glo-ops|galileo|geo|resource|weather|planet|sar|science|starlink)|weather\/(?:manifest|tile|image)|wind(?:\/|\/manifest|\/status|\/grid\/[A-Za-z0-9_-]+\.bin)?|terrain\/heights)$/.test(path);
}
