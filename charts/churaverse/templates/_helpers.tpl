{{/* Shared naming, label and image helpers. */}}
{{- define "churaverse.fullname" -}}
{{- default .Release.Name .Values.fullnameOverride | trunc 63 | trimSuffix "-" -}}
{{- end -}}

{{- define "churaverse.resourceName" -}}
{{- printf "%s-%s" (include "churaverse.fullname" (index . 0)) (index . 1) | trunc 63 | trimSuffix "-" -}}
{{- end -}}

{{- define "churaverse.labels" -}}
helm.sh/chart: {{ printf "%s-%s" .Chart.Name .Chart.Version | replace "+" "_" | quote }}
app.kubernetes.io/instance: {{ .Release.Name | quote }}
app.kubernetes.io/managed-by: {{ .Release.Service | quote }}
app.kubernetes.io/part-of: churaverse
{{- end -}}

{{- define "churaverse.componentLabels" -}}
{{- $ctx := index . 0 -}}
{{- $component := index . 1 -}}
{{ include "churaverse.labels" $ctx }}
app.kubernetes.io/name: {{ $component | quote }}
app.kubernetes.io/component: {{ $component | quote }}
{{ include "churaverse.selectorLabels" . }}
{{- end -}}

{{/* Keep the legacy selector so existing Deployments can be adopted without replacing immutable selectors. */}}
{{- define "churaverse.selectorLabels" -}}
{{- $ctx := index . 0 -}}
{{- $component := index . 1 -}}
app: {{ include "churaverse.resourceName" (list $ctx $component) }}
{{- end -}}

{{/* ServiceAccount used by backend pods. EKS Pod Identity grants S3 access for recordings to this name. */}}
{{- define "churaverse.backendServiceAccountName" -}}
{{- if .Values.backend.serviceAccount.name -}}
{{- .Values.backend.serviceAccount.name -}}
{{- else if .Values.backend.serviceAccount.create -}}
{{- include "churaverse.resourceName" (list . "backend") -}}
{{- else -}}
default
{{- end -}}
{{- end -}}

{{- define "churaverse.image" -}}
{{- $image := index . 0 -}}
{{- $base := $image.repository -}}
{{- if $image.registry -}}
{{- $base = printf "%s/%s" ($image.registry | trimSuffix "/") ($image.repository | trimPrefix "/") -}}
{{- end -}}
{{- if $image.digest -}}
{{- printf "%s@%s" $base $image.digest -}}
{{- else -}}
{{- required (printf "image.tag is required for %s" $image.repository) $image.tag | toString | printf "%s:%s" $base -}}
{{- end -}}
{{- end -}}

{{- define "churaverse.backendLivekitSecretName" -}}
{{- if .Values.backendLivekit.existingSecret -}}
{{- .Values.backendLivekit.existingSecret -}}
{{- else if .Values.externalSecrets.backendLivekitSecretName -}}
{{- .Values.externalSecrets.backendLivekitSecretName -}}
{{- else -}}
{{- printf "%s-livekit" (include "churaverse.fullname" .) -}}
{{- end -}}
{{- end -}}

{{- define "churaverse.livekitKeysSecretName" -}}
{{- if .Values.externalSecrets.livekitKeysSecretName -}}
{{- .Values.externalSecrets.livekitKeysSecretName -}}
{{- else -}}
{{- printf "%s-livekit-keys" (include "churaverse.fullname" .) -}}
{{- end -}}
{{- end -}}

{{- define "churaverse.appSecretName" -}}
{{- if .Values.externalSecrets.appSecretName -}}
{{- .Values.externalSecrets.appSecretName -}}
{{- else -}}
{{- printf "%s-app" (include "churaverse.fullname" .) -}}
{{- end -}}
{{- end -}}
