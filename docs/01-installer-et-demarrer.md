# Installer et démarrer

## Choisir sa version

| Version | Ce qu'elle fait | Où la trouver |
|---|---|---|
| **Windows** | Toutes les pages, données TopstepX en direct, synchro Notion, sauvegardes | Release [`latest`](https://github.com/Neal40/economic-calendar/releases/latest) : `Inner.Circle.Trader.exe` |
| **Mac** (Apple Silicon et Intel) | Comme Windows | Release `latest-mac` : `.dmg` |
| **Android** | Calendrier, News (FinancialJuice), Saisonnalité, Graphique | Release `latest-android` : `Inner-Circle-Trader-android.apk` |
| **Web** | Calendrier, pages de consultation, imports manuels | [neal40.github.io/economic-calendar](https://neal40.github.io/economic-calendar/) |

## Windows

1. Télécharge `Inner.Circle.Trader.exe` dans la dernière release.
2. Crée sur le Bureau un dossier **`Inner Circle Trader`**, mets-y le fichier et renomme-le **`Inner Circle Trader.exe`**.
3. Lance-le. Il n'y a rien à installer : l'app est portable. Les mises à jour se font depuis l'app (Paramètres › Profil › Application).

**Version installée (au choix)** : `Inner.Circle.Trader.Setup.exe`, dans la même release, est la même version en installeur. Il s'installe dans un dossier fixe que tu choisis (par exemple sur un autre disque que C:), avec un raccourci dans le menu Démarrer et sur le Bureau, et l'app ne décompresse plus rien dans `%TEMP%` au lancement. Pour la mettre à jour, télécharge le nouveau Setup.exe et lance-le : le bouton « Mettre à jour maintenant » ne sert qu'à l'exe portable, et la version installée t'envoie vers GitHub. Tes réglages et tes données sont les mêmes dans les deux versions, et la désinstallation les garde.

Le dossier `Bureau\Inner Circle Trader` reçoit aussi tes bougies enregistrées, tes sauvegardes, tes tableaux Excalidraw et le fichier de tes comptes prop firms (voir [Données et sécurité](10-donnees-et-securite.md)).

## Mac

1. Ouvre le `.dmg` de la release `latest-mac` et glisse l'app dans **Applications**.
2. L'app n'est pas notarisée par Apple. Au premier lancement : clic droit sur l'app puis **Ouvrir**. Si macOS refuse encore, lance dans le Terminal :
   ```bash
   xattr -cr "/Applications/Inner Circle Trader.app"
   ```

## Android

1. Sur le téléphone, télécharge `Inner-Circle-Trader-android.apk` (release `latest-android`).
2. Ouvre-le et autorise l'installation depuis cette source.
3. Pour mettre à jour : télécharge la nouvelle version et installe-la par-dessus. Tes données restent.

L'app Android montre quatre onglets en bas : **Calendrier**, **News** (FinancialJuice en plein écran), **Saisonnalité** et **Graphique**.

## Se connecter

### TopstepX

Le Journal, les Comptes et les bougies en direct du Graphique viennent de **ton** compte TopstepX. Deux façons de te connecter, au choix dans **Paramètres › Profil** :

- **Dans l'app** : une fenêtre TopstepX s'ouvre, tu te connectes comme sur le site (2FA comprise). La session est gardée entre deux lancements.
- **Depuis Chrome** : si tu es déjà connecté à TopstepX dans Chrome, le favori « Synchro App & TopstepX » envoie ta session à l'app.

Le bouton **⟳ Synchro TopstepX** du Journal relance la synchro et rouvre la connexion si la session a expiré.

### Notion (Review)

La Review lit et écrit dans tes bases Notion. Il faut une intégration Notion (un token) et partager les pages concernées avec elle :

1. Crée une intégration sur [notion.so/my-integrations](https://www.notion.so/my-integrations) et copie son token.
2. Dans l'app, ouvre **Review › Connexion Notion** (ou **⚙ Notion** dans le Journal) et colle le token.
3. Partage tes pages et bases Notion avec l'intégration. Le panneau te dit, page par page, ce que l'app voit et ce qui manque.

## Mettre à jour

- **Windows et Mac** : **Paramètres › Profil › Application › Mettre à jour maintenant**. Une pastille sur ton avatar signale une nouvelle version. L'app télécharge la version, vérifie sa taille et son empreinte, puis redémarre dessus.
- Après une mise à jour, la fenêtre **Quoi de neuf** résume les changements.
- **Android** : nouvelle APK installée par-dessus l'ancienne.
- **Web** : la page se met à jour toute seule.

## Premiers pas conseillés

1. **Calendrier Économique** : repère les news rouges de la semaine.
2. **Checklist › Avant la session** : fais ton check-in du matin (biais, news, plan).
3. **Graphique** : ouvre NQ ou ES, ajoute le pack ICT (sessions, niveaux, FVG).
4. **Journal de trading** : après la séance, synchronise TopstepX et regarde tes chiffres.
