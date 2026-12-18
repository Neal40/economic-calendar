# Paramètres

Le **Profil** s'ouvre en cliquant sur ton avatar, en haut du menu de gauche. Un point orange sur l'avatar signale une mise à jour disponible.

## Apparence

- **Thèmes** : Classique (clair), Noir, Matrix, Wall Street, ICT épuré, Ascension. Les thèmes sombres ont un menu qui s'ouvre en approchant la souris du bord gauche.
- **Couleurs des gains / pertes** : couleurs du thème, vert / rouge, bleu / orange, néon ou mono (Journal, Review, Comptes).
- **Chiffres en police mono** : les chiffres des KPI et de la Checklist s'alignent.
- **Surfaces en verre** : cartes floutées.
- **Animations réduites** : fonds animés figés et transitions coupées.

## Application (Windows / Mac)

- **Version** installée et **Mettre à jour maintenant**. L'app vérifie au lancement puis toutes les 3 heures. Le fichier téléchargé est contrôlé (taille et empreinte SHA-256 données par GitHub) avant d'être installé ; depuis la v1.185.4, une version sans empreinte est refusée au lieu d'être installée sans contrôle.
- **Quoi de neuf** : les nouveautés de ta version, aussi affichées une fois après chaque mise à jour.
- **Accélération graphique** : à couper si l'écran clignote ou si l'app est lente avec ta carte graphique (redémarrage de l'app).
- **Effets allégés** : flous coupés sur les très grands écrans (automatique, toujours ou jamais).
- **Ça rame ?** : une mesure de 10 secondes pendant que tu fais ce qui rame, puis un rapport détaillé prêt à copier.

## Alertes sur le téléphone et Discord

Reçois des notifications même loin du PC (l'app doit rester ouverte), sur ton téléphone avec l'appli **ntfy**, dans un **salon Discord**, ou les deux à la fois :

1. Dans « Envoyer par » (« Ajouter ou modifier » une fois une destination enregistrée), choisis **ntfy** (appli gratuite, iPhone et Android) ou **Un salon Discord** (webhook).
2. ntfy : bouton **Générer** pour un sujet difficile à deviner, puis abonne-toi à ce sujet dans l'appli ntfy.
3. Discord : dans le salon (ex. #alertes), Paramètres du salon › Intégrations › Webhooks › **Créer un webhook** › **Copier l'URL du webhook**, puis colle-la dans l'app. Pour être prévenu sur le téléphone, mets les notifications de ce salon sur « Tous les messages » dans l'appli Discord. Ne partage pas cette adresse : elle permet de poster dans le salon.
4. **Enregistrer et activer**, puis **Envoyer un test** pour vérifier.

Avec les deux enregistrés, chaque alerte part vers les deux. « Oublier le sujet ntfy » et « Oublier le webhook Discord » sont séparés.

| Alerte | Quand | Emoji dans Discord |
|---|---|---|
| Alertes du graphique | quand elles se déclenchent, avec le prix (case « Téléphone / Discord » de chaque alerte, cochée par défaut) | 📈 |
| News rouges | quelques minutes avant (5 par défaut), regroupées quand plusieurs tombent à la même heure | 📅 |
| Killzones | à leur début, du lundi au vendredi (celles choisies le matin dans la Checklist, sinon toutes) | ⏰ |
| News rouges FinancialJuice | dès qu'elles passent en rouge (réglées sur la page FinancialJuice) | 🚨 |
| Rappel de clôture TopstepX | 10 min avant la clôture (réglé dans « Rappel de clôture TopstepX ») | ⏳ |
| Rappels à heure fixe | à l'heure de chaque rappel, comme l'Opening Bell (réglés dans « Rappels à heure fixe ») | 🔔 |

**Couper les alertes** à tout moment. Sur l'app Windows / Mac, le sujet ntfy et l'adresse du webhook sont chiffrés sur ton PC et ne sont plus affichés ensuite.

## Rappel de clôture TopstepX

Topstep demande que toutes les positions soient fermées avant **16h10 New York** (15h10 à Chicago) chaque jour de semaine. Sinon TopstepX les ferme d'office. Les jours de clôture anticipée, l'heure limite avance :
- **13h00** New York la veille de Noël, le lendemain de Thanksgiving et la veille de l'Independence Day ;
- **12h45** les jours fériés où le CME s'arrête à midi (Martin Luther King Day, Presidents' Day, Memorial Day, Juneteenth, Independence Day, Labor Day, Thanksgiving) ;
- pas de rappel le 1er janvier et à Noël (marché fermé), ni le Vendredi saint : le CME y est fermé en général, sauf les années où un NFP tombe ce jour-là (séance courte, voir l'e-mail de Topstep).

Ces heures viennent de la page « Topstep Holiday Trading Hours » (2026). Topstep les confirme par e-mail avant chaque férié : en cas de doute, c'est leur e-mail qui fait foi.

Le rappel arrive **une fois par jour**, 10 minutes avant l'heure limite par défaut : bandeau en haut de l'app, son (type et volume réglables, bouton **Tester**), notification Windows qui reste affichée. Pour le recevoir aussi sur le téléphone ou dans Discord, coche « le rappel de clôture TopstepX » dans les alertes ci-dessus. Le panneau affiche l'heure limite du jour et les prochaines clôtures anticipées.

Activé par défaut sur l'app Windows, coupé sur la version Mac et la version web. Le rappel ne ferme aucune position.

## Rappels à heure fixe

Des rappels qui sonnent à une heure précise, comme celui de la clôture (v1.185.0). Au départ, il y en a un : **Opening Bell**, l'ouverture de Wall Street à **9h30 New York** (15h30 à Paris, 14h30 les deux ou trois semaines où les heures d'été des États-Unis et de l'Europe ne changent pas en même temps). Il est activé sur l'app Windows et sonne avec une cloche comme celle de Wall Street.

- **Ajouter** : « + Ajouter un rappel », puis donne-lui un nom, un message, une heure (de New York ou de ton PC), combien de minutes avant prévenir, les jours et le son. Tout est enregistré dès que tu changes quelque chose.
- **Modifier** : bouton « Modifier » de chaque rappel. **Couper** : la case à gauche. **Tester** : bandeau, son et notification tout de suite (sans téléphone ni journal).
- **Supprimer** : dans la fiche du rappel, deux clics (« Supprimer ce rappel » puis « Confirmer la suppression »). « Remettre l'Opening Bell » le recrée s'il a été supprimé.
- **Jours de bourse** : coché, le rappel ne sonne pas les jours fériés où Wall Street est fermé (Noël, 1er janvier…). Les jours de clôture anticipée, l'ouverture est normale.
- **Où il arrive** : bandeau en haut de l'app, son, notification Windows et, si la case « les rappels à heure fixe » est cochée dans « Alertes sur le téléphone et Discord », sur ton téléphone et dans Discord. Une fois par jour, même si l'app est sur une autre page ; ouverte jusqu'à 15 min en retard, l'app le donne quand même.
- **Lire les rappels envoyés** : « Derniers rappels envoyés » en bas du panneau (les 100 derniers sont gardés, « Vider » efface la liste).

## Connexions

- **TopstepX** : dans l'app ou depuis Chrome (voir [Installer et démarrer](01-installer-et-demarrer.md#topstepx)).
- **Notion** : depuis la Review (voir [Installer et démarrer](01-installer-et-demarrer.md#notion-review)).
- **TradingView** (facultatif) : réglages du graphique › Symbole › Se connecter à TradingView, pour plus d'historique selon ton abonnement.

## Menu de gauche

Change l'ordre des pages par glisser-déposer, entre les sections Menu principal, Laboratoire, Comptes et Paramètres, ou retire du menu celles dont tu ne te sers pas. Le Profil reste toujours accessible.

## Abonnement, Factures et Affiliation

- **Abonnement** et **Factures** : tes abonnements et tes factures liés au trading, rangés au même endroit.
- **Affiliation** : codes promo et liens d'affiliation des prop firms (voir [Comptes prop firms](07-comptes-prop-firms.md#affiliation)).
