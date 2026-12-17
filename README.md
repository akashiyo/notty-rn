# Notty

Notty est un carnet de notes intelligent multiplateforme construit avec Expo,
React Native et Expo Router. Les notes sont stockées localement et peuvent être
enrichies avec des actions IA (résumé et tags), en mode mock ou via une vraie API.

## Fonctionnalités

- liste, recherche, création, modification et suppression confirmée ;
- navigation entre liste, détail et édition ;
- persistance locale avec AsyncStorage ;
- résumé et proposition de tags avec états de chargement/erreur ;
- acceptation ou refus explicite des propositions IA : le résumé et les tags
  acceptés s'affichent sur la note et dans la liste, un refus ne change rien ;
- régénération automatique du résumé quand le contenu d'une note résumée est modifié ;
- deux modes IA : mock (sans clé ni réseau) ou API (fournisseur compatible OpenAI).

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

## Configuration de l'IA

Le mode se choisit avec `EXPO_PUBLIC_AI_MODE` dans un fichier `.env.local` à la
racine (jamais commité). Partez de l'exemple :

```bash
cp .env.example .env.local
```

Sans fichier `.env.local`, l'application démarre en mode **mock**.

### Mode `mock` (par défaut)

```env
EXPO_PUBLIC_AI_MODE=mock
```

Aucun réseau ni clé : les réponses sont simulées de façon déterministe et
volontairement naïve, pour développer ou faire une démo hors ligne.

- **Résumé** : les 35 premiers mots de la note (suivis de « … » si elle est plus longue).
- **Tags** : les 5 premiers mots distincts d'au moins 5 caractères, en minuscules.

L'écran de détail affiche « Mode démo (mock) » pour que ce soit clair.

### Mode `api`

```env
EXPO_PUBLIC_AI_MODE=api
EXPO_PUBLIC_AI_API_KEY=votre-cle
EXPO_PUBLIC_AI_MODEL=openai/gpt-oss-20b
# Optionnel, défaut : https://api.groq.com/openai/v1
EXPO_PUBLIC_AI_BASE_URL=
```

Tout fournisseur exposant l'endpoint `POST /chat/completions` compatible OpenAI
fonctionne (Groq par défaut, OpenAI, OpenRouter… via `EXPO_PUBLIC_AI_BASE_URL`).
Les prompts sont dans `src/services/prompts.ts`.

Après une modification du `.env.local`, rechargez complètement l'application.
Expo ne lit que `.env`, `.env.local`, `.env.development` et
`.env.development.local`.

> ⚠️ Les variables `EXPO_PUBLIC_*` sont intégrées en clair dans le bundle :
> n'utilisez ce mode qu'en développement. En production, la clé doit rester côté
> serveur (par exemple dans une route API Expo Router qui appelle le fournisseur).

## Aperçu

![Liste des notes](assets/screenshots/01-list.png)

![Édition d'une note](assets/screenshots/02-edit.png)

![Détail et actions IA](assets/screenshots/03-detail.png)

## Organisation

- `src/app/` contient les routes Expo Router ;
- `src/components/` contient les écrans et composants réutilisables ;
- `src/services/` contient la persistance, les prompts et le service IA (mock / API) ;
- `src/types/`, `src/utils/` et `src/context/` contiennent les contrats et la
  logique partagée.
