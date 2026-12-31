# Copie figée de koffi (Windows 64 bits)

Appels des fonctions de Windows (user32, kernel32, dwmapi) depuis `desktop/winapps.js` : mettre une fenêtre devant, la réduire.

Source : paquets npm **`koffi` 3.6.0** et **`@koromix/koffi-win32-x64` 3.6.0** (Niels Martignène, https://koffi.dev, licence MIT : `LICENSE.txt`).
Empreintes SHA-256 des archives d'origine (npm pack) :

- `koffi-3.6.0.tgz` — `8bbca0b9f536b1281ee74dc88a46d7b519b706a899b1aa67daa6838ab9f545c7`
- `koromix-koffi-win32-x64-3.6.0.tgz` — `eac31de15d76930de79ae87af10d6a2edde67026c41012ac4125dbe068961763`

Un seul fichier est gardé, sans modification : `win32-x64/koffi.node` (`package/win32_x64/koffi.node` de la seconde archive), SHA-256
`9b218f4be2565231164c16f4d9b06d36f55b70ba05d4cbffad9e1c17226f7142`. Le reste du paquet (chargeur, sources, autres systèmes) n'est pas utile : `winapps.js` charge ce fichier directement.

- L'empreinte est aussi dans `desktop/winapps.js` (`SHA`) : un fichier différent n'est jamais chargé.
- Module Node-API : il ne dépend pas de la version d'Electron.
- Jamais chargé sur Mac ni sur le web.

## Mettre à jour

1. `npm pack koffi@<version> @koromix/koffi-win32-x64@<version>` (noms exacts), lire le CHANGELOG, remplacer `koffi.node`, noter la version et les empreintes ici et `SHA` dans `winapps.js`.
2. `cd desktop && node --test winapps.test.js`, puis pousser : la construction Windows essaie la bascule avec de vraies fenêtres (`tools/check-winapps.js`) avant de publier.
