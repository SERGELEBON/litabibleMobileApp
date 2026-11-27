# LitaBible — application mobile (Expo / React Native)

Application mobile de [litabible.com](https://www.litabible.com). Elle reprend les fonctionnalités du site (dépôt `SERGELEBON/litabible-new`) et utilise **uniquement l'API du site**. Les clés des fournisseurs bibliques (api.bible, YouVersion, helloao…) restent donc côté serveur.

## Architecture

Le monorepo reprend l'architecture du SDK React de YouVersion (`platform-core` ← `platform-react-hooks` ← `platform-react-ui`) :

```
litabible/
├── packages/
│   ├── core/    @litabible/core   TypeScript pur, sans React
│   │            ApiClient (fetch, délai max., annulation, erreurs typées), schémas zod,
│   │            BibleClient / MediaClient / ContactClient, canon des 66 livres (USFM),
│   │            analyse des références (« Jean 3:16 »), plan de lecture, dates
│   ├── hooks/   @litabible/hooks  React + TanStack Query
│   │            LitabibleProvider, useVersions, useChapter, useBibleSearch,
│   │            useAudioVersions, useChapterAudio, useVideos, useSendContact, useDailyReading…
│   └── ui/      @litabible/ui     composants React Native
│                thème (bleu #1a4fa0 du site + mode sombre), i18n fr/en/es (dictionnaires du site),
│                ChapterView, VerseActionBar, BookPicker, VersionList, AudioPlayerBar, MonthCalendar…
└── apps/
    └── mobile/  @litabible/mobile  Expo SDK 58 + Expo Router
                 onglets : Bible · Aujourd'hui · Calendrier · Vidéos · Plus
                 écrans : livres, versions, enregistrements audio, recherche, à propos, contact, RDV du dimanche
```

Sens des dépendances : `core` ← `hooks` ← `ui` ← `apps/mobile`. Les paquets sont consommés directement en TypeScript (Metro configure le monorepo automatiquement depuis le SDK 52), donc il n'y a pas d'étape de build.

## API utilisée (www.litabible.com)

| Endpoint | Utilisation |
|---|---|
| `GET /api/bible/versions` | 25 versions regroupées par langue |
| `GET /api/bible/chapter?version&book(1..66)&chapter` | Texte d'un chapitre (`404 nt_only`, `502 unavailable` gérés) |
| `GET /api/bible/search?q&version&limit` | Recherche plein texte |
| `GET /api/bible/audio/versions` · `GET /api/bible/audio?audio&book&chapter` | Bible audio (MP3) |
| `GET /api/youtube` | Vidéos de la chaîne YouTube |
| `POST /api/contact` | Formulaire de contact (mêmes règles de validation que le serveur) |

## Bonnes pratiques appliquées

- **Validation à la frontière** : chaque réponse est vérifiée par un schéma zod, et les erreurs sont typées (`ApiError`, `ContentUnavailableError`, `ApiTimeoutError`).
- **Cache et hors-ligne** : le cache TanStack Query est persisté dans AsyncStorage, donc les chapitres déjà lus restent lisibles sans réseau. Les chapitres voisins sont préchargés. Les URL audio signées ne sont jamais persistées.
- **Mobile** : `onlineManager` est relié à NetInfo et `focusManager` à AppState. Pas de nouvel essai pour les erreurs 4xx ni pour les contenus indisponibles.
- **Préférences persistées** (zustand + AsyncStorage) : langue, thème, version, enregistrement audio, taille du texte, dernière position.
- **Surlignages** : clés USFM propres à chaque version (`LSG:JHN.3.16`), avec les 6 couleurs du site.
- **Accessibilité** : rôles et labels sur tous les contrôles, cibles tactiles d'au moins 44 pt, mode sombre.
- **Qualité** : TypeScript strict (`noUncheckedIndexedAccess`), ESLint (`eslint-config-expo`), 30 tests unitaires (Vitest) sur `core`, `expo-doctor` 20/20.

## Langue et partage

- **English par défaut.** Au premier lancement, un écran propose English / Français / Español, avec le titre écrit dans les trois langues. Un bouton jaune « 🌐 EN » reste visible en haut de chaque écran (lecteur et onglets) pour changer de langue. Changer de langue change aussi la version par défaut (BSB → LSG → RVR09).
- **Partage de versets en image** : la photo « Bible ouverte » du site (`vitrail-bg.jpg`) sert de fond par défaut, avec deux autres fonds au choix (bleu LitaBible, nuit). L'image est générée en 1080×1350 (`react-native-view-shot`) puis partagée (`expo-sharing`). Le partage en texte reste possible.

## Films bibliques (intégrés)

L'onglet **Vidéos** comporte deux sections :
- **Films bibliques** : l'API Arclight du Jesus Film Project (gratuite, sans clé), dans la langue de l'app. On y trouve JESUS, *La Vie de Jésus (Jean)*, LUMO (Matthieu, Marc, Luc, Jean, Actes), *Le livre des Actes*, le film pour enfants, The BibleProject…, avec un lecteur `expo-video` (HLS), la liste des épisodes et des liens « Lire dans la Bible » vers les passages cités par chaque film. Code : `packages/core/src/films.ts`, `packages/hooks/src/films.ts`, `apps/mobile/src/app/film/[id].tsx`.
- **Chaîne LitaBible** : les vidéos YouTube récupérées par `/api/youtube`.

## Fonds pour le partage de versets

Il y a **18 fonds au choix** : la photo « Bible ouverte » du site (fond par défaut), 14 photos Unsplash (licence libre, crédits dans `assets/backgrounds/CREDITS.json`) et 2 couleurs. S'y ajoutent les **photos de l'utilisateur** (« Ma photo ») : elles sont recadrées au format 4:5, copiées dans l'espace privé de l'app (12 au maximum) et retirées par un appui long. Le dernier fond choisi est mémorisé.

## Mode clair / nuit

Un bouton 🌙/☀️ figure dans chaque en-tête, à côté du bouton de langue. Le panneau « Affichage » du lecteur (icône ◐) propose aussi la taille du texte et les modes Clair / Nuit / Automatique.

## Comptes créés avec contact@litabible.com

| Service | Statut |
|---|---|
| Bible Brain (clé API) | Formulaire rempli. **À faire par vous** : cocher la licence DBP, valider le reCAPTCHA, puis cliquer sur Submit. Une fois la clé reçue, la mettre dans `apps/mobile/.env` (`EXPO_PUBLIC_BIBLE_BRAIN_KEY`). |
| Jesus Film (Arclight) | Aucun compte nécessaire. Une clé éventuelle se met dans `EXPO_PUBLIC_ARCLIGHT_API_KEY`. |
| GitHub (code + APK) | Dépôt public `SERGELEBON/litabibleMobileApp`. L'APK est construit par GitHub Actions, donc pas besoin de compte Expo/EAS pour Android. |
| Expo (stores, plus tard) | Facultatif, seulement pour EAS / App Store. Le compte existant (guehi.com) suffit. |

## Piste pour les vidéos bibliques (gratuit)

| API | Clé | Contenu | Remarque |
|---|---|---|---|
| **Arclight — Jesus Film Project** `api.arclight.org/v2` | non (testé sans clé) | ~1 200 vidéos, 89 séries/films en français : JESUS, *La Vie de Jésus (Jean)*, *Le livre des Actes*, LUMO, *Comment lire la Bible*… | Liens HLS/MP4 directs (mux.com), sous-titres VTT, miniatures. Lire les conditions d'utilisation de jesusfilm.org avant publication. |
| **Bible Brain — Faith Comes By Hearing** `4.dbt.io` | oui, gratuite sur demande | Films LUMO (4 évangiles) en de nombreuses langues | URL signées (CloudFront) |
| **YouTube Data API v3** | oui (quota gratuit) | Chaînes BibleProject, LitaBible… | Lecture via le lecteur YouTube |

## Commandes

Node ≥ 22.13 est requis (`nvm use 22`).

```bash
npm install            # depuis la racine (workspaces npm)
npm run android        # Metro + ouverture dans l'émulateur / Expo Go
npm run ios            # simulateur iOS (macOS)
npm run typecheck      # tsc sur les 4 workspaces
npm test               # tests unitaires de core
npm run lint           # ESLint sur tout le monorepo
```

Build de production Android : voir la section **Publication** ci-dessous (GitHub Actions + Obtainium).

## Onglet « Langues » (langues locales)

Bouton jaune pulsé au centre de la barre d'onglets (animation coupée si « réduire les animations »
est activé dans le téléphone). Pour chaque langue : versions, **Lire**, **Écouter** (audio du site)
et **Films** (films bibliques doublés dans la langue). Choisir une langue bascule la Bible (texte +
audio) ; les menus restent dans la langue de l'interface. Un champ de recherche (sans accents :
« ebrie » trouve « Ébrié ») filtre la liste.

| Langue | Texte | Audio / films | Source |
|---|---|---|---|
| Twi, Ewe, Yorùbá, Igbo, Hausa, Wolof, Malinké | ✅ | audio du site + films | litabible.com, Jesus Film Project |
| **Soussou (Sosoxui)** | ✅ Bible complète | films | [eBible.org](https://ebible.org/Scriptures/details.php?id=sus) via [bible.helloao.org](https://bible.helloao.org) (licence CC BY-NC-ND : crédit affiché, texte non modifié) |
| **Mooré, Dioula, Baoulé, Agni, Bété (Daloa, Gagnoa), Gouro, Ga, Bambara** | bientôt | ✅ films (JÉSUS, séries…) | Jesus Film Project (Arclight, gratuit) |
| **Yaouré** | ✅ Nouveau Testament | — | eBible.org via bible.helloao.org (CC BY-NC-ND) |
| **Guéré, Adjoukrou, Abidji, Ébrié**, Abouré, Avikam, Bakwé, Dan (Yacouba), Dida (Yocoboué), Djimini, Gagou, Godié, Koulango (Bondoukou, Bouna), Kroumen (Tépo), Lobi, Malinké, Mwan, Nzema, Sénoufo (Cebaara, Nyarafolo), Tagbana, Toura, Wobé | bientôt | ✅ film JÉSUS | Jesus Film Project |

Recherche faite (novembre 2026) : aucune source **libre** de texte pour Mooré, Gouro, Bété, Baoulé,
Ga, Guéré, Abidji, Ébrié, Attié, Abbey, Abron, Alladian, Mahou (ni film pour ces 5 derniers).
Adjoukrou, Wobé, Mwan, Kroumen (Tépo) et Djimini (Bible complète) ont un texte sur eBible.org mais
**non redistribuable**. Attention au code `aby` : c'est l'Aneme Wake (Papouasie), pas l'Abbey. Dioula (Bible complète), Agni (NT), Dan/Yacouba et Wè existent sur eBible.org mais sont
**non redistribuables** (© Wycliffe) : il faut l'accord écrit de l'éditeur (Alliance Biblique de
Côte d'Ivoire / Wycliffe) avant de les intégrer. Les Bibles audio de ces langues existent chez
Bible Brain (Faith Comes By Hearing) : la clé API demandée permettra de les ajouter.

Ajouter une langue : `packages/core/src/bible/open-bible.ts` (texte libre) ou
`FILM_ONLY_LANGUAGES` dans `packages/core/src/bible/languages.ts` (id Arclight :
`https://api.arclight.org/v2/media-languages?iso3=<code>`).

## Verset du jour

Carte en haut de « Aujourd'hui » (verset dans la version du lecteur) et **notification
quotidienne** facultative : proposée dans la carte (« Activer ») et dans **Plus → Notification du
verset du jour** (heure au choix). La permission Android n'est demandée qu'à l'activation. Les
7 prochains jours sont programmés localement (pas de serveur) et reprogrammés à chaque retour dans
l'app ; toucher la notification ouvre le verset dans la Bible.

## Publication et mises à jour automatiques (GitHub Actions + Obtainium)

Dépôt : <https://github.com/SERGELEBON/litabibleMobileApp>

Chaque **tag `vX.Y.Z`** déclenche [release-android.yml](.github/workflows/release-android.yml) :
vérifications → `expo prebuild` → APK signé (arm64-v8a + armeabi-v7a) → **GitHub Release**
`LitaBible-vX.Y.Z.apk` (+ empreinte `.sha256`). [ci.yml](.github/workflows/ci.yml) vérifie
types, lint et tests à chaque push sur `main` et à chaque pull request.

### Configuration unique (Settings → Secrets and variables → Actions)

| Type | Nom | Valeur |
|---|---|---|
| Secret | `ANDROID_KEYSTORE_BASE64` | contenu de `~/.litabible/keystore-base64.txt` |
| Secret | `LITABIBLE_KEYSTORE_PASSWORD` | dans `~/.litabible/release-signing.env` |
| Secret | `LITABIBLE_KEY_PASSWORD` | dans `~/.litabible/release-signing.env` (identique au précédent) |
| Variable | `LITABIBLE_KEY_ALIAS` | `litabible` (facultatif : valeur par défaut) |
| Variable | `EXPO_PUBLIC_ARCLIGHT_API_KEY` | facultatif (l'API Jesus Film marche sans clé) |
| Variable | `EXPO_PUBLIC_BIBLE_BRAIN_KEY` | facultatif, dès réception de la clé Bible Brain |

Les `EXPO_PUBLIC_*` sont intégrées en clair dans l'APK : ce sont des **variables**, pas des secrets.

> La clé de signature (`~/.litabible/`) ne doit **jamais** être commitée ni perdue :
> sans elle, les téléphones refuseront les mises à jour (signature différente).
> Garde une copie de sauvegarde hors de cet ordinateur (clé USB, gestionnaire de mots de passe).

### Publier une nouvelle version

```bash
npm run release -- current   # première fois : publie 1.0.0 telle quelle
npm run release              # correctif : 1.0.0 -> 1.0.1
npm run release -- minor     # nouveautés : 1.0.0 -> 1.1.0
npm run release -- major     # 1.0.0 -> 2.0.0
```

Le script vérifie types / lint / tests, incrémente `version` et `versionCode` dans
`apps/mobile/app.json`, commit, crée le tag et pousse. GitHub Actions construit puis publie la Release.
**Sans ligne de commande** : sur GitHub, *Actions → Release Android → Run workflow*.
Cocher « Publier aussi une GitHub Release » publie la version actuelle d'`app.json`
(penser à l'augmenter avant : `version` + `versionCode`), sinon l'APK est seulement construit.

**Où trouver l'APK** :
- dans la **Release** (`LitaBible-vX.Y.Z.apk`), c'est elle que suit Obtainium ;
- dans chaque **run GitHub Actions**, section *Artifacts* (`LitaBible-vX.Y.Z-apk`, gardé 30 jours,
  téléchargement réservé aux personnes connectées à GitHub) ;
- l'empreinte SHA-256 est affichée dans le résumé du run et jointe en `.sha256`.

### Installer et recevoir les mises à jour (téléphone Android)

1. Installer **Obtainium** (depuis ses Releases GitHub ou F-Droid).
2. *Add App* → URL : `https://github.com/SERGELEBON/litabibleMobileApp` → *Add*.
3. Obtainium installe LitaBible puis vérifie les nouvelles versions en arrière-plan.

### Build local signé

```bash
set -a; . ~/.litabible/release-signing.env; set +a
cd apps/mobile && npx expo prebuild --platform android
cd android && ./gradlew assembleRelease
# -> apps/mobile/android/app/build/outputs/apk/release/app-release.apk
```

## Correctif : boucle infinie de l'audio

« Maximum update depth exceeded » : à la fin d'un enregistrement, `didJustFinish` restait vrai pendant que l'effet de passage au chapitre suivant dépendait de `position`. Chaque nouveau chapitre relançait donc l'effet, qui passait au suivant, et ainsi de suite (de Jean 3 jusqu'à Romains 7 avant l'erreur). Désormais l'avance n'a lieu qu'une fois par fin d'enregistrement (`useReaderAudio.ts`), et `openChapter` ne fait rien quand le chapitre demandé est déjà ouvert. Vérifié sur émulateur : à la fin de 3 Jean 1, l'app passe une seule fois à Jude 1 et la lecture continue.

## Correctif : « GO_BACK was not handled »

Quand l'app s'ouvrait directement sur un sélecteur (rechargement, lien profond, restauration Android), choisir un élément appelait `router.back()` sans écran derrière, ce qui provoquait une erreur. Tous les écrans modaux passent maintenant par `closeOrHome()` (`apps/mobile/src/lib/navigation.ts`) : retour arrière s'il est possible, sinon ouverture du lecteur.

## Différences volontaires avec le site

- **« Mon réseau » (chat socket.io)** n'est pas repris : son serveur (`mini-services/chat-service`, port 3003) n'est pas déployé sur Vercel, et `litabible.com/socket.io/` ne répond pas.
- **Les podcasts** ne sont pas repris : les URL du site sont des exemples (`exemple.org`).
- **La lecture quotidienne** affiche le vrai texte des chapitres du plan, alors que la page du site montre des lectures d'exemple statiques.
- **Le plan de lecture** compte les jours en UTC. Le site calcule à partir de minuit *local*, si bien qu'en France (UTC+1) il affiche la lecture de la veille par rapport au Ghana ou à la Côte d'Ivoire. Le bug reste à corriger aussi dans `src/data/reading-plan.ts` du site.
- **L'audio** ne passe jamais à une autre langue sans le dire : l'API renvoie BSB (anglais) pour un identifiant inconnu, alors l'app propose de choisir un enregistrement.
