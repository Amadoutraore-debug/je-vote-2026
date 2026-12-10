# Je vote 2026 — Grand prix du public

Site de vote en ligne : concours « Ma commune préférée » et « Ma région préférée », classement en direct, une voix par appareil, par jour et par concours.

Le site est statique (GitHub Pages) et les votes sont stockés dans **Firebase Firestore** (gratuit jusqu'à 50 000 lectures et 20 000 écritures par jour).

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | La page (mise en forme, bannière, règlement) |
| `app.js` | Candidats, logique de vote et classement |
| `firebase-config.js` | La configuration de votre projet Firebase (à remplir) |
| `firestore.rules` | Les règles de sécurité à coller dans Firebase |

## Configurer Firebase (une seule fois, environ 10 minutes)

1. Allez sur https://console.firebase.google.com et cliquez sur **Créer un projet** (Google Analytics n'est pas nécessaire).
2. **Build > Authentication > Commencer > Sign-in method** : activez **Anonyme**.
3. **Build > Firestore Database > Créer une base de données** : choisissez un emplacement (par exemple `eur3`), puis le **mode production**.
4. Dans Firestore, onglet **Règles** : remplacez tout le texte par le contenu de `firestore.rules`, puis **Publier**.
5. **Paramètres du projet (roue dentée) > Général > Vos applications > icône Web `</>`** : enregistrez une application, copiez l'objet `firebaseConfig` et collez ses valeurs dans `firebase-config.js`.
6. **Authentication > Paramètres > Domaines autorisés** : ajoutez `VOTRE-NOM.github.io`.

La configuration Web de Firebase n'est pas un secret : elle peut être publique, ce sont les règles de sécurité qui protègent les votes.

## Modifier les candidats ou la date de clôture

- Candidats : listes `COMMUNES` et `REGIONS` en haut de `app.js`. Les identifiants ne contiennent que des minuscules et des chiffres.
- Clôture : `CLOSE` dans `app.js` **et** `votingOpen()` dans `firestore.rules` (à republier dans Firebase).

## Limites à connaître

- Une voix = un appareil/navigateur. Quelqu'un qui vide ses données de navigation ou change de navigateur peut revoter. Pour un concours à fort enjeu, ajoutez la connexion par téléphone (Firebase Phone Auth) et Firebase App Check.
- Les votes ne peuvent pas être modifiés ni supprimés depuis le site ; l'organisateur peut les voir et les corriger dans la console Firebase.
