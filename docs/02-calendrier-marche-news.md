# Calendrier, Marché et news

## Calendrier Économique

Les news économiques **USD**, en **heure de New York**, pour préparer ta semaine.

### Lire le calendrier

| Signe | Sens |
|---|---|
| Rouge / orange / gris | impact fort (High) / moyen (Medium) / faible (Low) |
| ☾ | résultat d'entreprise après la clôture |
| ✳ | résultat d'entreprise avant l'ouverture |
| ◌ | heure pas encore connue |

- Les **jours fériés** de la bourse de New York sont calculés et marqués.
- **Roll et échéance des contrats d'indices** (point violet, toujours affichés) : le « Roll ES / NQ » le lundi de la semaine d'échéance (date du CME), et l'« Échéance ES / NQ » le 3e vendredi de mars, juin, septembre et décembre à 9:30, heure de New York (quadruple witching ; la veille si ce vendredi est férié). Sur les graphiques d'indices, un trait violet marque l'échéance et l'heure réelle du roll (celle de TopstepX).
- **Clic sur une news rouge ou orange** : son détail (date, heure de New York, prévision, précédent, réel quand le calendrier les a) et la **réaction du NQ** aux 12 dernières publications de la même news : amplitude haut - bas et sens de la clôture 5, 15 et 30 minutes après l'heure de la news, en points, avec les bougies 1 min de TopstepX (app Windows / Mac, connectée à TopstepX). « **Compléter l'historique** » lit 6 mois de news passées sur Forex Factory, une seule fois. **Modifier la journée** ouvre l'édition du jour comme avant. C'est le passé, pas une prévision.
- Chaque semaine reçoit un **libellé** automatique (« NFP week », « Fed decision Wed · CPI Thu »…), modifiable.
- Les filtres **High / Medium / Low / Earnings** sont gardés d'une ouverture à l'autre.

### Les vues

- **Par mois** : la grille du mois, une case par jour.
- **Par semaine** : une ligne par jour (news et ton plan), en style **Liste**, ou **Focus jour** (la journée en grand, les autres en retrait).
- **Sur téléphone** : un agenda du mois. La bande des jours en haut (un point rouge par news forte) mène au jour touché ; une carte par jour en dessous.

### Ton plan du jour

Clique un jour pour ouvrir son éditeur : tes notes, ton plan et le statut de la journée (par exemple « Low probability »). Tu peux aussi ajouter ou corriger une news : elle est alors marquée comme tienne et n'est plus modifiée par les mises à jour automatiques.

### D'où viennent les news

- Le calendrier de départ est construit à partir de Forex Factory et des dates officielles (Fed, BLS, BEA, Census).
- **Chaque soir**, les news de la semaine sont relues sur Forex Factory et fusionnées : heures, impacts et noms à jour, news ajoutées ou retirées. L'app reprend la relecture au lancement puis toutes les heures.
- **App Windows / Mac** : les deux semaines suivantes sont aussi lues, pour voir les news à venir avant le dimanche.
- La ligne **Sources** sous le calendrier indique quand la dernière relecture a eu lieu.

### Earnings

Les résultats des grosses sociétés du NQ et de l'ES viennent du calendrier du Nasdaq, relu chaque soir. ◌ = heure pas encore confirmée : la date peut aussi bouger. Une société que tu as écrite toi-même n'est jamais modifiée ni répétée.

### Autres outils de la page

- **Stats — ce à quoi s'attendre chaque jour** : quel jour tombent habituellement le CPI, le PPI, le NFP, le FOMC…
- **Earnings tracker** : les résultats d'entreprises des 30 prochains jours.

## Préparer

Ta semaine sur un seul écran. Dès le samedi, la page montre la semaine suivante.

- **Les 5 jours** : news rouges et orange, earnings, fériés et ton plan. Un clic ouvre l'éditeur du jour.
- **COT** : positions nettes des commerciaux et des gros spéculateurs (rapport « legacy » de la CFTC, futures seuls ; NQ, ES et YM avec les micros). « Sur la semaine » compare au rapport d'il y a une semaine. « Place, 0 à 100 » : 0 = position la plus basse de la période choisie, 100 = la plus haute.
- **Saisonnalité** : ce que le marché a fait la même semaine (lundi → vendredi) les années d'avant, à côté d'une semaine quelconque des mêmes années.
- Les semaines d'échéance (3e vendredi de mars, juin, septembre, décembre), la variation du COT des indices est gonflée par le changement de contrat : la page le signale.
- « Actualiser » lit directement la CFTC. Elle publie en général le vendredi à 15:30, heure de New York, avec les positions du mardi.

C'est du contexte, pas un signal.

## Marché

La page *Market* de Forex Factory dans l'app, en heure de New York : prix de l'instrument, performance sur plusieurs périodes, graphique, actualités et sessions de marché.

- Des mises en page toutes prêtes (**Forex**, **Macro**, **Event**, **System Focused**) et les tiennes, avec les blocs de ton choix.
- Si Forex Factory demande une vérification anti-robot, l'app ouvre une fenêtre visible pour que tu la passes toi-même ; ensuite tout reprend.
- **Forex Factory bloque la lecture** (v1.178.0) : les prix, les scanners et les graphiques viennent alors de **TradingView** (OANDA, TVC, Bitstamp, lecture anonyme). Les actualités, positions des traders et cotations des brokers, propres à Forex Factory, restent indisponibles. La vérification devient facultative (« Essayer la vérification ») : pendant que Cloudflare vérifie, l'app ne touche plus à la page.

## FinancialJuice

Le fil de news en direct de FinancialJuice, dans l'app. Sur Android, c'est l'onglet **News**, en plein écran.

**Alerte news rouges** (v1.178.0, app Windows / Mac), au-dessus du fil :
- L'app relit les dernières headlines toutes les 20 s. Une news **rouge** (fort impact) qui tombe : bandeau rouge en haut à droite (lien vers la news), son, notification Windows.
- **Sans les chiffres économiques** par défaut (« UK Manufacturing PMI Flash Actual 51.5 (Forecast 52.9, Previous 53.0) ») : seulement les headlines du style Trump, Iran, NVIDIA. Case « Aussi les chiffres économiques » pour les avoir.
- **Mots à ignorer** (ex. Swedish, Riksbank), **son** (les 8 sons des alertes du graphique, ▶ pour écouter) et **volume**, notification Windows, bandeau gardé jusqu'à ce que tu le fermes, **Tester l'alerte**, et la liste des dernières alertes.
- Sur ton téléphone : Paramètres › Profil › Alertes sur le téléphone, case « les news rouges de FinancialJuice ».
- Au lancement, les news déjà publiées ne sont pas annoncées. Une news qui passe en rouge après coup l'est.

## Les news sur le graphique

Sur la page **Graphique**, un choix en quatre boutons : **Bulles**, **Traits**, **Les deux** ou **Rien**. Il se fait dans le panneau **Actualités** (barre de droite), dans **Réglages › Événements**, ou au clic droit sur le graphique › **News sur le graphique**, et vaut pour tous les graphiques.

- **Traits** : une ligne verticale pointillée à l'heure de chaque news (rouge ou orange selon l'impact). Bouton **Visibilité des traits…** pour ne les garder que sur certaines unités de temps (ex. seulement en 1 minute).
- **Bulles** : un rond « US » en bas du graphique, au pied du trait, news à venir comprises (rouge = impact fort, un chiffre quand plusieurs news tombent à la même heure). Passe la souris dessus pour voir l'heure et le nom des news.
- **Pastilles des prochaines news** (« mer. 14:00 › » en bas à droite, une par jour, pour les news hors de l'écran) : coupées par défaut, case dans **Réglages › Événements**. Un clic sur une pastille amène le graphique jusqu'aux traits.
- Le panneau **Actualités** liste les news du calendrier ; un clic sur une news amène le graphique à son heure.

## Alertes de news sur le téléphone

**Paramètres › Profil › Alertes sur le téléphone** : une notification quelques minutes avant chaque news rouge (5 minutes par défaut). Voir [Paramètres](09-parametres.md#alertes-sur-le-téléphone).
