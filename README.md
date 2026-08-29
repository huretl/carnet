# Carnet

Application Android de suivi d'entraînement : natation, course à pied, musculation.
Tout est stocké sur le téléphone, sans compte ni connexion.

L'écran principal est un cadran hebdomadaire inspiré des horloges de bassin : sept
secteurs, un par jour, et chaque séance y trace son arc à la couleur de sa discipline.

---

## 1. Créer le projet

Il faut Node.js 18 ou plus. Dans un terminal :

```bash
npx create-expo-app@latest carnet --template blank
cd carnet
```

Cette commande génère un projet Expo à jour, avec les bonnes versions.

## 2. Ajouter les trois dépendances

```bash
npx expo install @react-native-async-storage/async-storage react-native-svg @react-native-community/datetimepicker
```

- `async-storage` : conserve les séances sur le téléphone
- `react-native-svg` : dessine le cadran
- `datetimepicker` : le calendrier natif pour dater une séance

## 3. Copier les fichiers de l'archive

Décompresse `carnet-app.zip` et remplace, dans le projet créé à l'étape 1 :

```
App.js
app.json
eas.json
src/                 (dossier entier)
assets/icon.png
assets/adaptive-icon.png
assets/splash-icon.png
assets/favicon.png
```

Si ton `app.json` généré contient déjà un bloc `plugins` avec `expo-splash-screen`,
garde-le et recopie seulement les clés `name`, `slug`, `icon`, `userInterfaceStyle`,
`backgroundColor` et `android`.

## 4. Essayer avant de compiler

```bash
npx expo start
```

Installe **Expo Go** depuis le Play Store, scanne le QR code affiché dans le terminal :
l'app tourne sur ton téléphone en quelques secondes. C'est le moyen le plus rapide de
tester et d'ajuster le code — chaque modification se recharge automatiquement.

## 5. Fabriquer l'APK

```bash
npm install -g eas-cli
eas login            # crée un compte Expo gratuit si besoin
eas build:configure  # répondre Android
eas build -p android --profile preview
```

La compilation se fait sur les serveurs d'Expo (10 à 20 minutes la première fois, le
niveau gratuit suffit). À la fin, tu reçois un lien de téléchargement, plus un QR code
dans le terminal.

## 6. Installer sur le téléphone

Ouvre le lien depuis le téléphone, télécharge l'APK, appuie dessus. Android demandera
l'autorisation d'installer des applications depuis cette source — accepte-la pour ton
navigateur ou ton gestionnaire de fichiers.

L'icône « Carnet » apparaît sur l'écran d'accueil. C'est une vraie application : elle
fonctionne hors connexion, en avion, au bord du bassin.

---

## Bon à savoir

**Les données vivent sur le téléphone.** Aucune synchronisation, aucun serveur. En
contrepartie : désinstaller l'app efface les séances. Pour une sauvegarde, il faudrait
ajouter un export — dis-le-moi si tu en veux un.

**Mettre à jour l'app.** Modifie le code, incrémente `versionCode` dans `app.json`,
relance `eas build -p android --profile preview`, réinstalle l'APK par-dessus. Les
données enregistrées sont conservées.

**Publier sur le Play Store** (facultatif) : compte développeur Google à 25 $ une seule
fois, puis `eas build --profile production` et `eas submit`.

## Structure du code

```
App.js                       onglets, chargement et sauvegarde
src/theme.js                 palette et polices
src/utils.js                 dates, allures, volumes, records
src/storage.js               lecture/écriture AsyncStorage
src/components/WeekDial.js   le cadran hebdomadaire
src/components/UI.js         champs, sélecteurs, étiquettes
src/screens/WeekScreen.js    écran Semaine
src/screens/JournalScreen.js écran Journal
src/screens/SessionForm.js   saisie et modification d'une séance
```

## Ce qui est enregistré

| Discipline  | Champs |
|-------------|--------|
| Natation    | distance (m), durée, bassin (25 m / 50 m / eau libre), nage, allure /100 m calculée |
| Course      | distance (km), durée, dénivelé, type de sortie, allure /km calculée |
| Musculation | durée, exercices (séries × répétitions × charge), volume total calculé |

Plus, pour toutes : la date, un ressenti sur cinq, et des notes libres.
