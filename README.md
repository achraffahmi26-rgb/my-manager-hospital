# Système de Gestion Hospitalière — MyManager Hospital

Application web **front-end uniquement** (HTML, CSS, JavaScript vanilla) pour gérer les
opérations courantes d'un hôpital : patients, médecins, rendez-vous, pharmacie,
chambres/admissions et facturation/paiements. Les données sont persistées dans le
`localStorage` du navigateur et des données d'exemple sont chargées au premier lancement.

> Projet d'apprentissage / démonstration. Ce n'est pas un système médical de production :
> l'authentification est une démo locale (voir « Limites ») et aucune donnée réelle de
> patient ne doit y être saisie.

<p align="center"><img src="docs/screenshots/dashboard.png" alt="Tableau de bord" width="760"></p>

🎬 [Vidéo de démonstration](docs/demo.mp4)

## Identité visuelle

Interface clinique calme **teal / menthe** : fond menthe très clair, cartes blanches,
teal profond pour la structure (en-tête, tableaux), menthe pour les accents et les états
positifs. Navigation en pilules, cartes statistiques, badges d'état et mise en page
responsive (mobile inclus).

## Fonctionnalités

- **Tableau de bord** (`index.html`) : statistiques réelles et graphiques Chart.js
  (patients par sexe, revenus mensuels calculés depuis les factures, services, occupation).
- **Patients** (`patients.html`) : CRUD, recherche, export CSV.
- **Médecins** (`doctors.html`) : CRUD, spécialités, services et horaires.
- **Rendez-vous** (`appointments.html`) : planification patient ↔ médecin, statuts,
  détection de conflits d'horaire.
- **Pharmacie** (`pharmacy.html`) : médicaments, stocks/alertes, prescriptions.
- **Chambres** (`rooms.html`) : chambres, capacité/occupation, admissions/sorties.
- **Facturation** (`billing.html`) : factures multi-services, TVA, paiements et historique
  (la logique de paiement est dans `js/billing.js`).
- **Connexion démo avec rôles réels** (`login.html`) : chaque compte conserve son rôle
  (Administrateur, Médecin, Infirmier), affiché dans l'en-tête ; « Se souvenir de moi »
  restaure la session pendant 7 jours ; déconnexion depuis toutes les pages.
- **Données d'exemple** (`data/sample-data.json`) : 5 patients, 5 médecins,
  5 rendez-vous, 5 médicaments, 5 chambres, 3 factures, normalisées au chargement.

## Comptes de démonstration

Trois comptes de démonstration locaux existent (Administrateur, Médecin,
Infirmier). Leurs identifiants sont définis dans `js/auth.js` et ne sont
volontairement pas republiés ici ; ce sont des comptes fictifs de démo,
pas des identifiants réels.

« Mot de passe oublié » est honnête : cette démo locale n'envoie aucun email et ne
réinitialise aucun mot de passe.

## Captures d'écran

| Connexion | Patients |
|---|---|
| <img src="docs/screenshots/login.png" alt="Connexion" width="430"> | <img src="docs/screenshots/patients.png" alt="Patients" width="430"> |

| Médecins | Rendez-vous |
|---|---|
| <img src="docs/screenshots/doctors.png" alt="Médecins" width="430"> | <img src="docs/screenshots/appointments.png" alt="Rendez-vous" width="430"> |

| Pharmacie | Chambres |
|---|---|
| <img src="docs/screenshots/pharmacy.png" alt="Pharmacie" width="430"> | <img src="docs/screenshots/rooms.png" alt="Chambres" width="430"> |

| Facturation | Mobile |
|---|---|
| <img src="docs/screenshots/billing.png" alt="Facturation" width="430"> | <img src="docs/screenshots/mobile-dashboard.png" alt="Tableau de bord mobile" width="240"> |

## Technologies

- HTML5, CSS3 (`css/style.css`), JavaScript vanilla (un script par module dans `js/`)
- `localStorage` / `sessionStorage` pour la persistance locale
- Chart.js 4.4.1 et Font Awesome 6.0.0 **embarqués localement** dans `vendor/`
  (aucune connexion internet requise)

## Structure

```text
my-manager-hospital/
├── login.html            # Connexion (démo locale, rôles)
├── index.html            # Tableau de bord
├── patients.html
├── doctors.html
├── appointments.html
├── pharmacy.html
├── rooms.html
├── billing.html          # Factures + paiements
├── css/style.css         # Thème clinique teal / menthe
├── js/
│   ├── storage.js        # Données locales, migration, import validé
│   ├── auth.js           # Session démo, rôles, « se souvenir de moi »
│   ├── dashboard.js
│   ├── patients.js
│   ├── doctors.js
│   ├── appointments.js
│   ├── pharmacy.js
│   ├── rooms.js
│   └── billing.js        # Facturation et paiements
├── data/sample-data.json
├── vendor/               # Chart.js + Font Awesome (local, hors-ligne)
├── docs/
│   ├── demo.mp4          # Vidéo de démonstration (14 s)
│   └── screenshots/      # Captures réelles de l'application
├── .gitignore
└── README.md
```

## Lancer le projet

Aucune installation ni build. Servir le dossier avec un serveur statique (recommandé,
car les données d'exemple sont chargées depuis `data/sample-data.json`) :

```bash
python3 -m http.server 8000
# puis ouvrir http://localhost:8000/login.html
```

## Limites connues

- Authentification et rôles **de démonstration uniquement**, côté navigateur :
  aucune protection réelle, aucun chiffrement, aucune conformité RGPD/HIPAA revendiquée.
- Données stockées dans un seul navigateur (`localStorage`) : pas de partage
  multi-utilisateur, pas de sauvegarde serveur.
- Les rôles sont affichés et conservés, mais ne restreignent pas encore les pages
  accessibles (pas de contrôle d'accès par rôle dans cette démo).

## Pistes d'évolution

- Backend + base de données (authentification serveur, rôles réels, audit).
- Contrôle d'accès par rôle côté interface puis côté serveur.
- Tests automatisés des modules CRUD.

## Auteur

Achraf Fahmi — projet réalisé dans le cadre du mini-projet MyManager Backoffice.
