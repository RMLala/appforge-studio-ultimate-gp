# AppForge Ultimate Business Manager

Application de gestion métier et console d'administration des licences AppForge.

- Nom commercial : **AppForge Ultimate Business Manager**.
- Version : **1.2.0** (versionCode 120).
- Android application ID : `com.rmlala.appforgebusiness`.
- Product ID conservé pour compatibilité Worker : `APPFORGE-STUDIO`.
- Ressource Cloud D1 de l'application : `business_ultimate`.
- Worker V3 central : `https://appforge-license-api.lalainaadclick.workers.dev`.
- Application HTML autonome embarquée : `app/src/main/assets/index.html`.
- Icône Android : vecteur AppForge A existant `app/src/main/res/drawable/ic_launcher.xml`, référencé par le manifeste.

## Fonctions principales

- CRM, catalogue, ventes, facturation, paiements, projets, production, livraisons et support.
- Administration centrale des applications, licences et politiques Cloud par Product ID.
- Activation Trial 7 jours, contrôle de statut, Cloud D1 et stockage de fichiers R2.
- Chiffrement des sauvegardes côté client, révisions et fusion contrôlée.
- Espace partagé Workspace V3 : propriétaire, invitations, rôles, sessions, journal d'audit et instantanés partagés.
- Données métier locales conservées sur l'appareil ; la synchronisation partagée est activée uniquement lorsque les droits serveur du produit le permettent.

## Android

- Variantes de compatibilité : API 23 et API 29.
- Target SDK : 35.
- JDK 17, Android SDK platform/build-tools 35.0.0 et Gradle 8.9.

Validation locale Debug :
```bash
gradle --no-daemon assembleApi23Debug assembleApi29Debug
```

Release de production :
- Le workflow GitHub Actions construit uniquement `assembleApi29Release` pour la livraison.
- La signature utilise les secrets d'organisation `KEYSTORE_BASE64`, `KEY_ALIAS`, `KEYSTORE_PASSWORD` et `KEY_PASSWORD`.
- Aucun keystore ni mot de passe de production n'est versionné dans le dépôt.
- Les PR construisent les variantes Debug et exécutent les contrôles ; elles ne produisent pas d'APK de production signé.

## Gouvernance des licences et du Cloud

La page Applications configure, par Product ID, les droits Cloud, la collaboration, l'espace partagé et les plafonds d'utilisateurs/appareils. Les décisions d'autorisation sont prises par le Worker V3 et stockées dans D1.

Les espaces partagés sont distincts des snapshots Cloud individuels par licence. L'interface Workspace de cette console partage uniquement les données métier de Business Manager. Pour les autres Product ID, la console configure les politiques ; chaque application cliente doit intégrer son propre parcours Workspace. Un utilisateur rejoint l'espace correspondant via invitation ; les rôles serveur Owner, Editor et Viewer sont vérifiés par le Worker. Un Viewer ne peut pas écrire un snapshot partagé.

## Identité de l'application

Le nom affiché est **AppForge Ultimate Business Manager**. Le Product ID technique `APPFORGE-STUDIO` reste inchangé afin de préserver les licences déjà émises et la configuration Worker existante. L'icône AppForge existante est conservée, sans remplacement graphique.
