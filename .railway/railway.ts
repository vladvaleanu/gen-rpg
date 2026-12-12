import { defineRailway, github, project, service, volume } from "railway/iac";

/**
 * Railway infrastructure for the game server (docs/decisions/0004-dev-flow.md).
 * Preview with `railway config plan`, apply with `railway config apply`.
 * This repository owns only the "server" partial: other services in the project are untouched.
 */
export const partial = "server";

export default defineRailway(() => {
  // SQLite lives here (decision 0011): players, Grimoire, cache, match logs, telemetry. Railway
  // tells the server the mount path in RAILWAY_VOLUME_MOUNT_PATH.
  const data = volume("arena-data", { region: "iad", sizeMB: 5000 });

  const server = service("server", {
    // Production follows main and waits for the GitHub CI checks before deploying.
    source: github("vladvaleanu/gen-rpg", { branch: "main", checkSuites: true }),
    build: {
      builder: "RAILPACK",
      buildEnvironment: "V3",
      // The client is built into apps/client/dist; the server serves it at "/" (decision 0012).
      buildCommand: "pnpm --filter @arena/client build",
      // Changes only to docs, tools or the client do not redeploy the server.
      watchPatterns: [
        "apps/server/**",
        "apps/client/**",
        "packages/**",
        "package.json",
        "pnpm-lock.yaml",
        "pnpm-workspace.yaml",
        ".nvmrc",
        ".railway/**",
        "docs/design-archive/**",
      ],
    },
    deploy: {
      startCommand: "pnpm --filter @arena/server start",
      healthcheckPath: "/health",
      healthcheckTimeout: 120,
      restartPolicyType: "ON_FAILURE",
      restartPolicyMaxRetries: 5,
    },
    // One replica: Colyseus rooms live in memory and SQLite is a file (decision 0003).
    replicas: { iad: 1 },
    volumeMounts: { "/data": data },
    // Public address, declared here so an apply never drops it.
    networking: { serviceDomains: { "arena-de-cenusa.up.railway.app": {} } },
  });

  return project("gen-rpg", {
    variables: { managed: false },
    resources: [server, data],
  });
});
