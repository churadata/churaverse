# Churaverse Helm chart

This chart installs the Churaverse frontend, backend, LiveKit token API and nginx routing layer on Kubernetes. Chart 0.2.0 also includes optional recording settings and a backend ServiceAccount for workload identity. Install the LiveKit server separately.

## Supply deployment values

Use a separate values file for the target environment. Start from `values.yaml` and provide:

- Application image repositories and immutable tags or SHA-256 digests.
- The application hostname, frontend LiveKit URL, backend CORS hostname and token API allowed origin.
- A Secret for the LiveKit token API or a reference to an External Secrets key and SecretStore. Keep credentials in the secret store.
- An ingress class and annotations appropriate to the cluster when ingress is enabled. Leave the class empty to use the cluster default. For LiveKit ingress, specify the name of an existing LiveKit Service.

The backend runs with one replica until the Socket.IO configuration supports multiple replicas. The nginx routes forward `/backend/` and `/backend_livekit/` to the corresponding services.

Screen recording is disabled by default. Enable it only for a backend image that supports recording, and supply the recording LiveKit URL and room, AWS region, S3 bucket and OAuth configuration. The backend ServiceAccount must have access to the recording bucket. The chart derives the frontend origin and OAuth redirect URI from `frontend.serverDomain` unless explicitly overridden.

## Validate and install

```sh
helm lint charts/churaverse -f charts/churaverse/ci/values.yaml --strict
helm template churaverse charts/churaverse -f charts/churaverse/ci/values.yaml
```

`ci/values.yaml` contains examples for template validation. For an installation, use your own values file:

```sh
helm upgrade --install churaverse charts/churaverse \
  --namespace churaverse --create-namespace \
  -f /path/to/environment-values.yaml
```

The namespace must be able to pull all images. If enabled, External Secrets Operator and the configured SecretStore must already be available in the cluster.
