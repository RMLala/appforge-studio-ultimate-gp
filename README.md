# AppForge Studio Ultimate — Android

- Android WebView wrapper for the standalone HTML application at `app/src/main/assets/index.html`.
- Android application ID: `com.rmlala.appforgebusiness`.
- Licence product ID used by the embedded application: `APPFORGE-STUDIO`.
- Central Worker: `https://appforge-license-api.lalainaadclick.workers.dev`.
- Cloud resource: `business_ultimate`.
- Version: 1.1.6 (versionCode 114).
- Minimum Android versions: API 23 and API 29 variants; target SDK 35.
- JavaScript and DOM storage are enabled for the local application and V3 licence/Cloud workflows.
- HTTPS-only network policy; external non-file links are handed to Android.

## Build

Requires JDK 17, Android SDK platform 35 / build-tools 35.0.0 and Gradle 8.9.

Debug validation:
```bash
gradle assembleApi23Debug assembleApi29Debug
```

Production API29 Release is built only in GitHub Actions on `main`, using the organisation secrets `KEYSTORE_BASE64`, `KEY_ALIAS`, `KEYSTORE_PASSWORD`, and `KEY_PASSWORD`. The workflow decodes the signing key into the runner workspace and does not store it in the repository. Pull requests build Debug variants only.

Do not use test keystores or hard-coded passwords for distributable releases.

## Administration Cloud & utilisateurs

La page Applications permet de configurer, pour chaque Product ID, l'autorisation Cloud, le mode collaboratif souhaité, le plafond d'utilisateurs, le plafond d'appareils et l'espace partagé. Les paramètres sont stockés dans D1 par le Worker V3 central.

Le mode collaboratif reste une politique préparatoire tant que le runtime multi-utilisateur (comptes, invitations, rôles serveur, audit et synchronisation partagée) n'est pas livré. La console l'indique explicitement.
