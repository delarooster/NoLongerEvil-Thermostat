# Homelab TypeScript server

This branch retains the TypeScript server from upstream commit `3f41dc2`. Upstream's current `main` and `open-source-prototype` branches no longer contain `server/`. Keep this branch as the base for local server maintenance rather than merging it into the fork's upstream-synced `main`.

The source changes here cover the deployed Nest Away/Eco reporting and schedule repair, plus the availability repair that treats valid subscribe requests as device activity and waits ten minutes before declaring the device offline.

The availability image is an overlay on the exact previously deployed Away/Eco repair image. It replaces only the compiled HTTP handler and watchdog modules, so other uncommitted local source changes are not included in the running image.

```bash
cd server
npm ci
npm run type-check
npm run build
docker build --platform linux/amd64 -f Dockerfile.availability \
  -t ghcr.io/delarooster/nolongerevil:availability-heartbeat-20261014 .
```

The overlay build context is restricted by `Dockerfile.availability.dockerignore`. The Kubernetes deployment is maintained separately in `dlr-cluster_homelab/manifests/nolongerevil/deployment.yaml` and pins the resulting amd64 image digest. TLS keys, environment files, and SQLite data stay outside this fork.

## Humidifier overlay

`Dockerfile.humidifier` layers the compiled MQTT modules onto the deployed availability image
(`sha256:2bcc12b…`). Every other compiled module in that image matches this branch's build byte for byte.
It adds a Home Assistant humidifier entity for a humidifier on the Star terminal
(`target_humidity_enabled`, `target_humidity`, `humidifier_state`), and raw `<prefix>/<serial>/<object>/<field>/set`
writes now notify the thermostat instead of waiting for its next sync.

```bash
cd server
npm ci
npm test
docker build --platform linux/amd64 -f Dockerfile.humidifier \
  -t ghcr.io/delarooster/nolongerevil:humidifier-20261204 .
```

## Readiness overlay

`Dockerfile.readiness` layers the compiled `IntegrationManager` and `MqttIntegration` modules onto the humidifier
image (`sha256:25ab56b8…`). Every other runtime module in that image matches this branch's build byte for byte.
The MQTT integration is marked ready before its first state publish, so Home Assistant gets state at startup, and
the integration reloads only when a connection setting changes, not on the first change check after boot.

```bash
cd server
npm ci
npm test
docker buildx build --platform linux/amd64 --provenance=false -f Dockerfile.readiness \
  -t ghcr.io/delarooster/nolongerevil:readiness-20261204 --push .
```

Deployed as amd64 manifest digest `sha256:a76405ca15c8c0cab0e2df2638b8f13ec30385c2367e1cfd610934aa08faf2b7`.
