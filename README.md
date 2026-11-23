# Notty

Notty est un carnet de notes intelligent multiplateforme construit avec Expo,
React Native et Expo Router. Les notes sont stockées localement et peuvent être
enrichies avec des actions IA en mode mock.

## Fonctionnalités

- liste, recherche, création, modification et suppression confirmée ;
- navigation entre liste, détail et édition ;
- persistance locale avec AsyncStorage ;
- résumé et proposition de tags avec états de chargement/erreur ;
- acceptation ou refus explicite des propositions IA ;
- mode mock déterministe, utilisable sans clé API ni réseau.

## Démarrage

```bash
npm install
npm run start
```

Raccourcis Expo :

```bash
npm run android
npm run ios
npm run web
```

Validation :

```bash
npm run lint
npx tsc --noEmit
npx expo export --platform web
```

## Aperçu

![Liste des notes](assets/screenshots/01-list.png)

![Édition d'une note](assets/screenshots/02-edit.png)

![Détail et actions IA](assets/screenshots/03-detail.png)

## Organisation

- `src/app/` contient les routes Expo Router ;
- `src/components/` contient les écrans et composants réutilisables ;
- `src/services/` contient la persistance, les prompts et le service IA mock ;
- `src/types/`, `src/utils/` et `src/context/` contiennent les contrats et la
  logique partagée.
