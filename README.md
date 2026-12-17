# Notty

Notty est un carnet de notes intelligent multiplateforme construit avec Expo,
React Native et Expo Router. Les notes sont stockées localement et peuvent être
enrichies par l'IA (résumé et tags).

## Fonctionnalités

- **Notes** : liste, recherche (titre, contenu, tags), création, modification et
  suppression confirmée. Les notes sont gardées dans un contexte React
  (`NotesContext`) et persistées avec AsyncStorage.
- **Résumé et tags IA** : depuis le détail d'une note, l'IA propose un résumé ou
  des tags. La proposition s'affiche dans une carte avec « Accepter » ou
  « Refuser ». Si elle est acceptée, elle est enregistrée dans les champs
  `summary` et `tags` de la note, puis affichée sur la note et dans la liste. Si
  elle est refusée, la note ne change pas.
- **Résumé toujours à jour** : quand on modifie le contenu d'une note déjà
  résumée, l'écran d'édition prévient que le résumé sera régénéré, puis le
  régénère automatiquement à l'enregistrement.
- **Deux modes IA** : un mock qui fonctionne hors ligne, ou une vraie IA appelée
  via un proxy serveur qui garde la clé API secrète.

## Démarrage

```bash
npm install
cp .env.example .env.local   # puis choisir le mode IA (voir ci-dessous)
npm run start
```

Validation : `npm run lint` et `npx tsc --noEmit`.

## Configuration de l'IA

La configuration se fait dans `.env.local`, qui est ignoré par git. Sans ce
fichier, l'app démarre en mode mock. Après une modification, il faut recharger
complètement l'app.

```env
# "mock" (par défaut) ou "api"
EXPO_PUBLIC_AI_MODE=mock

# Mode "api" uniquement : variables lues par le serveur, jamais intégrées à l'app
AI_API_KEY=votre-cle
AI_MODEL=openai/gpt-oss-20b
# Optionnel, défaut : https://api.groq.com/openai/v1
AI_BASE_URL=
```

- **Mode `mock`** : sans réseau ni clé. Les réponses sont volontairement
  naïves : le résumé reprend les 35 premiers mots de la note, et les tags sont
  les 5 premiers mots distincts d'au moins 5 lettres. L'app affiche
  « Mode démo (mock) ».
- **Mode `api`** : un vrai modèle est appelé via le proxy. Tout fournisseur
  compatible OpenAI (`/chat/completions`) fonctionne : Groq, OpenAI,
  OpenRouter…

## Le proxy IA

Expo intègre en clair dans l'app toutes les variables `EXPO_PUBLIC_*`. Une clé
API placée dans l'app serait donc lisible par n'importe qui. L'app ne contient
donc aucune clé : elle passe par une route API Expo Router, qui s'exécute côté
serveur.

```
App  ── POST /api/ai { action, title, content } ──►  Route serveur  ── clé AI_API_KEY ──►  Fournisseur IA
     ◄────────────── { value } ou { error } ───────                 ◄──── réponse ──────
```

- `src/services/ai.ts` (client) : en mode mock, il calcule la réponse
  localement. En mode api, il fait `fetch("/api/ai")`.
- `src/app/api/ai+api.ts` (route) : elle vérifie la requête (action connue, note
  non vide et de taille limitée), puis renvoie le résultat ou un message d'erreur.
- `src/server/aiProvider.ts` (serveur) : il construit le prompt
  (`src/services/prompts.ts`), appelle le fournisseur avec la clé et
  transforme la réponse en liste de tags.

En développement, `npx expo start` sert à la fois l'app et la route. Sur
téléphone, l'URL `/api/ai` est automatiquement redirigée vers le serveur de dev.

## Aperçu

![Liste des notes](assets/screenshots/01-list.png)

![Édition d'une note](assets/screenshots/02-edit.png)

![Détail et actions IA](assets/screenshots/03-detail.png)

## Organisation

- `src/app/` : écrans Expo Router et route API (`api/ai+api.ts`) ;
- `src/components/` : écrans et composants réutilisables ;
- `src/services/` : persistance, prompts et service IA client ;
- `src/server/` : code serveur uniquement (appel au fournisseur IA) ;
- `src/types/`, `src/utils/`, `src/context/` : types, utilitaires et état partagé.
