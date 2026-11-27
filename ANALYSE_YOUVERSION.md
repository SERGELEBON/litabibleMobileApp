# Rétro-ingénierie : application « Bible » (YouVersion)

> App Store : https://apps.apple.com/us/app/bible/id282935706
> Analyse du 27/11/2026, faite à partir de sources publiques : métadonnées App Store, dépôts GitHub publics de YouVersion et offres d'emploi.
> Je n'ai **pas** décompilé le binaire iOS : il est chiffré par FairPlay (DRM Apple), et le désassembler irait contre les conditions d'utilisation.

---

## 1. Fiche d'identité

| Champ | Valeur |
|---|---|
| Éditeur | Life.Church (ministère YouVersion, Edmond, Oklahoma) |
| Bundle ID | `tv.lifechurch.bible` |
| Version actuelle | 11.36.1 (20/11/2026) |
| iOS minimum | 18.0 |
| Taille | ~182 Mo |
| Note | 4,91 / 5, sur environ 13,9 millions d'avis |
| Langues de l'interface | 63 |
| Prix | Gratuit, sans pub ni achat intégré (financé par des dons) |
| Apps sœurs | Bible App for Kids, Bible Lite (pour les zones à faible connexion), app KaiOS |

**Fonctionnalités principales** : lecteur multi-versions (plus de 2 000 versions, plus de 1 500 langues), audio (y compris dramatisé), versions hors-ligne, verset du jour, plans de lecture, surlignages, notes et favoris, images de versets (« Verse Images »), prières, amis et partage, Guided Prayer, onglet Discover (personnalisé depuis la v11.36), widgets iOS.

---

## 2. Dépôt GitHub : l'app est-elle open source ?

**Non.** Le code source des apps iOS et Android principales est **propriétaire**.
Les organisations GitHub [`youversion`](https://github.com/youversion) et [`lifechurch`](https://github.com/lifechurch) publient en revanche des briques très instructives :

| Dépôt | Langage | Intérêt |
|---|---|---|
| [`kaios-bible-preact`](https://github.com/youversion/kaios-bible-preact) | TS / Preact | **Vraie app Bible YouVersion** (version KaiOS/JioPhone), sous licence MIT. Elle contient des bibles hors-ligne au format interne |
| [`platform-sdk-swift`](https://github.com/youversion/platform-sdk-swift) | Swift / SwiftUI | SDK officiel iOS : lecteur complet `BibleReaderView`, VOTD, connexion |
| [`platform-sdk-kotlin`](https://github.com/youversion/platform-sdk-kotlin) | Kotlin / Compose | SDK Android (Ktor, Koin, Coil, kotlinx.serialization) |
| [`platform-sdk-react`](https://github.com/youversion/platform-sdk-react) | TS / React | SDK web |
| [`platform-sdk-reactnative-expo`](https://github.com/youversion/platform-sdk-reactnative-expo) | TS | SDK React Native / Expo |
| [`platform-skills`](https://github.com/youversion/platform-skills) | Markdown | Documentation de l'API REST destinée aux LLM |
| [`usfm-references`](https://github.com/youversion/usfm-references) | Python | Validateur de références USFM (`JHN.3.16`) |
| [`versification-specification`](https://github.com/youversion/versification-specification) | — | Correspondances de versification entre traductions |
| `snowplow-flutter-tracker` (fork) | — | Indice d'usage de **Flutter** en interne |
| `bitrise-step-maestro-test` | Go | CI sur **Bitrise** et tests UI avec **Maestro** |
| `loop-localization` | Python | Synchronisation des traductions de l'interface avec **Crowdin** |
| `lifechurch/k8s-deploy-helper` | Shell | Backend conteneurisé sur **Kubernetes** (GitLab CI) |
| `lifechurch/aiosolr` | Python | Recherche plein texte sur **Apache Solr** |

---

## 3. Pile technique déduite

### Mobile
- **iOS** : natif Swift/SwiftUI (le SDK public cible iOS 17+, l'app iOS 18+). Le code historique est probablement en Objective-C/UIKit, puisque l'app existe depuis 2008.
- **Android** : natif Kotlin et Jetpack Compose, plus **Flutter** pour certains modules. Les offres d'emploi demandent « Flutter/Dart, iOS, Android » avec des architectures MVVM et Clean Architecture.
- **Analytics** : Snowplow (trackers Android et Flutter forkés).
- **CI/CD** : Bitrise, avec tests end-to-end Maestro.
- **i18n** : Crowdin.

### Backend
- Python (marshmallow, gearman, aiosolr, crony), Go, Ruby. Microservices sur Kubernetes.
- Recherche : Apache Solr.
- Monitoring : Sentry, Cronitor, Pingdom, StatusCake.
- CDN : Fastly.
- Web : React et Node.js (bible.com).

### Domaines et API observés

| Hôte | Rôle |
|---|---|
| `api.youversion.com/v1/...` | **API publique « Platform »** (clé d'application) |
| `api.youversion.com/auth/{authorize,token,callback,me}` | OAuth2 + PKCE (« Sign in with YouVersion ») |
| `*.youversionapi.com` (ex. `bible.youversionapi.com/3.1`) | API interne historique de l'app (format `{response:{code,data}}`) |
| `offline-bibles-cdn.youversionapi.com/bible/text/offline/{id}-{build}.zip` | Téléchargement des bibles hors-ligne |
| `audio-bible-cdn.youversionapi.com/{audioId}/32k/{BOOK}/{ch}-{hash}.mp3` | Audio en MP3 32 kbps |
| `audio-hls.youversionapi.com/.../{ch}.m3u8` | Audio en streaming HLS (m4a) |
| `images.youversion.com`, `cdn.youversion.com` | Avatars, images de versets, CSS du lecteur |

---

## 4. Modèle de données (extrait réel du ZIP hors-ligne `206.zip` = WEB US)

Une bible hors-ligne est un **ZIP qui contient un fichier JSON par chapitre**, soit 1 389 fichiers pour la WEB avec les deutérocanoniques.

```
206.zip
├── _version.json      ← métadonnées de la version
├── GEN.1.json
├── ...
└── REV.22.json
```

### `_version.json` (extrait)
```json
{
  "id": 206,
  "abbreviation": "engWEBUS",
  "local_abbreviation": "WEBUS",
  "title": "World English Bible, American English Edition...",
  "audio": true,
  "language": { "iso_639_1": "en", "iso_639_3": "eng", "text_direction": "ltr" },
  "copyright_short": { "html": "...", "text": "PUBLIC DOMAIN" },
  "publisher": { "id": 253, "name": "eBible.org" },
  "offline": {
    "build": { "min": 73, "max": 73 },
    "url": "//offline-bibles-cdn.youversionapi.com/bible/text/offline/206-73.zip",
    "always_allow_updates": true
  }
}
```

### `JHN.3.json` (structure)
```json
{ "response": { "code": 200, "buildtime": "...", "data": {
    "reference": { "usfm": ["JHN.3"], "human": "John 3", "version_id": 206 },
    "previous":  { "usfm": ["JHN.2"], "human": "John 2" },
    "next":      { "usfm": ["JHN.4"], "human": "John 4" },
    "copyright": { "html": "...", "text": "..." },
    "audio": [{ "id": 809, "dramatized": true, "timing_available": false,
                "download_urls": { "format_mp3_32k": "...", "format_hls": "..." } }],
    "content": "<div class=\"version vid206\">...HTML...</div>"
}}}
```

### HTML du contenu (format maison, issu de l'USFM)
```html
<div class="chapter ch3" data-usfm="JHN.3">
  <div class="label">3</div>
  <div class="p">
    <span class="verse v1" data-usfm="JHN.3.1">
      <span class="label">1</span><span class="content">Now there was...</span>
    </span>
    <span class="wj"><span class="content">“Most certainly...</span></span>   <!-- paroles de Jésus -->
    <span class="note f"><span class="label">#</span><span class="body">...</span></span> <!-- note de bas de page -->
  </div>
</div>
```

Points clés :
- **Identifiant universel = USFM** : `LIVRE.CHAPITRE.VERSET` (`JHN.3.16`, `GEN.1`, `JHN.3.16-17`). Les surlignages, notes, plans et le partage reposent tous sur cet identifiant.
- Un même verset peut être **coupé sur plusieurs paragraphes** : plusieurs `<span>` portent alors le même `data-usfm`. Il faut regrouper par `data-usfm` pour sélectionner un verset.
- Les classes suivent les marqueurs USFM : `p`, `q1`, `q2`, `s1` (titres), `wj`, `note f`, `nd`, etc.

---

## 5. API publique YouVersion Platform

Inscription gratuite sur https://platform.youversion.com pour obtenir une **clé d'application**. Cette clé n'est pas secrète.

```
GET https://api.youversion.com/v1/...
X-YVP-App-Key: <clé>
Accept: application/json
```

| Endpoint | Usage |
|---|---|
| `GET /v1/bibles?language_ranges[]=fr` | Liste des versions accessibles (paginée, `page_token`) |
| `GET /v1/bibles/{id}` | Métadonnées, livres, copyright |
| `GET /v1/bibles/{id}/index` | Table des matières (livres et chapitres) |
| `GET /v1/bibles/{id}/books/{BOOK}/chapters` | Liste des chapitres |
| `GET /v1/bibles/{id}/passages/{usfm}?format=text\|html` | **Texte biblique** |
| `GET /v1/verse-of-the-days/{1..366}` | Verset du jour, qui renvoie une référence et non le texte |
| `GET /v1/languages` | Langues |
| `GET/POST/DELETE /v1/highlights[/{usfm}]` | Surlignages de l'utilisateur connecté (Bearer) |
| `GET /v1/images`, `/v1/search-images` | Images de versets |
| `GET /v1/search-verses`, `/v1/search-unified`, `/v1/search-topics` | Recherche |
| `GET /v1/organizations/{id}` | Églises et organisations |
| `/auth/authorize` → `/auth/token` (PKCE) | Connexion OAuth avec un compte YouVersion |

Les en-têtes envoyés par le SDK Swift sont `x-yvp-app-key`, `x-yvp-sdk: SwiftSDK=x.y.z`, `x-yvp-installation-id` et `Authorization: Bearer <token>`.
CSS et polices officielles du lecteur : `https://cdn.youversion.com/platform/1/bible.css` et `https://api.youversion.com/v1/fonts/1/stylesheet?app_key=...`.

---

## 6. Architecture du lecteur (SDK Swift `YouVersionPlatformReader`)

```
BibleReaderView (SwiftUI)
 ├─ BibleReaderViewModel        ← état central (version, chapitre, police, thème)
 │   ├─ +Navigation             ← chapitre précédent/suivant, sélecteur livre/chapitre
 │   ├─ +Highlighting           ← sélection de versets et couleurs
 │   ├─ +Search                 ← recherche
 │   └─ ReaderFonts             ← taille et famille de police
 ├─ Components/ (NavigationBar, Capsule, BookAndChapterPicker, Drawer, HeaderMenu)
 ├─ Sheets/ (FontSettings, Footnotes, Search, Intro)
 └─ VerseScrollCoordinator      ← défilement vers un verset précis
```

Modules du SDK : `Core` (API, modèles, cache) → `UI` (BibleTextView, VotdView, bouton de connexion) → `Reader` (lecteur complet). On retrouve le même découpage en Kotlin : `platform-core`, `platform-ui`, `platform-reader`.

Architecture de l'app KaiOS : monorepo Yarn + Turbo, `kaios-core` partagé, une app par langue, routeur à hash, ZIP décompressé avec `fflate`, cache LRU en mémoire de 20 entrées.

---

## 7. Fonctionnement des fonctionnalités clés (hypothèses de rétro-conception)

| Fonctionnalité | Mécanisme probable |
|---|---|
| **Hors-ligne** | Le ZIP versionné (`{id}-{build}.zip`) est téléchargé depuis le CDN puis décompressé à la demande. `build.min/max` sert à la mise à jour |
| **Audio** | HLS pour le streaming, MP3 32k pour le téléchargement. `timing_available` indique si la synchronisation verset/audio existe |
| **Surlignages, notes, favoris** | Les objets « moments » sont rattachés à des références USFM et synchronisés avec le compte. Stockage local d'abord, puis synchronisation |
| **Verset du jour** | Calendrier fixe de 366 jours (`day` → `passage_id`). Le texte est ensuite chargé dans la version choisie. Notification locale quotidienne |
| **Plans de lecture** | Un plan est une suite de jours, chaque jour une liste de références USFM et de contenus dévotionnels, avec la progression stockée côté serveur |
| **Versification** | Table de correspondance entre traditions (par ex. Psaumes en numérotation hébraïque ou LXX) pour les vues parallèles |
| **Licences** | Chaque version a ses droits (`platforms`, `offline`, copyright). Les versions sous licence (NIV, LSG 1910 = domaine public, mais S21/BDS/NBS sous licence) restent soumises à l'éditeur |

---

## 8. Recommandations pour **litabible**

1. **Contenu biblique** : deux options légales.
   - L'**API YouVersion Platform**, gratuite avec une clé. Elle donne accès à de nombreuses versions selon les licences acceptées, et il faut afficher le copyright.
   - Des textes **libres** venant d'eBible.org (USFM et USX) : pour le français, la *Louis Segond 1910*, la *Bible Crampon* ou la *Darby* ; pour l'anglais, la WEB ; pour l'Inde, les versions IRV en CC-BY-SA. Les ZIP du dépôt KaiOS (WEB, HHBD, IRV) sont redistribuables selon leur `NOTICE`.
2. **Réutiliser le format interne** (ZIP avec un JSON par chapitre et du HTML annoté en `data-usfm`) : il est simple, il marche hors-ligne et il a fait ses preuves.
3. **USFM partout** pour les identifiants de versets. Le validateur `usfm-references` sert à contrôler les références.
4. **Choix techniques** : Flutter, React Native/Expo (un SDK officiel existe) ou natif. Pour aller vite en multiplateforme, `platform-sdk-reactnative-expo` fournit déjà un lecteur.
5. **À ne pas copier** : la marque, le logo, les icônes (« not licensed for reuse »), les textes sous licence ou le contenu des plans de lecture.

---

## Sources
- App Store et iTunes Lookup API : `https://itunes.apple.com/lookup?id=282935706`
- https://github.com/youversion, https://github.com/lifechurch
- https://developers.youversion.com, https://platform.youversion.com
- https://en.wikipedia.org/wiki/YouVersion
- Offres d'emploi Life.Church : https://jobs.lever.co/life
