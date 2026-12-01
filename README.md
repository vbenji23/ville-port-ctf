la police ne c'est pas qui vous etes serer vous pirater et vous fondre dans la mase de cette ville en ligne web  https://vbenji23.github.io/ville-port-ctf/

# ⚓ Ville-Port — une ville entière à pirater

CTF web jouable dans le navigateur. Ville-Port est une petite ville fictive où tout est en ligne : la boulangerie, la mairie, la bibliothèque, la banque, le commissariat… et la radio locale, qui diffuse les mêmes publicités en boucle depuis des années.

**Objectif : remonter la ville bâtiment par bâtiment et prendre le contrôle de Radio Ville-Port FM pour diffuser ton propre message.**

## Jouer

- En ligne : activer GitHub Pages sur la branche `main` (Settings → Pages), puis ouvrir `https://<pseudo>.github.io/<depot>/`
- En local : `python3 -m http.server` dans le dossier, puis ouvrir `http://localhost:8000`

> Il vaut mieux passer par un petit serveur plutôt que d'ouvrir `index.html` directement : certains navigateurs bloquent les cookies en `file://`.

## Principe

- Une **carte** de la ville : chaque bâtiment ouvre son site dans un **navigateur simulé**.
- La **barre d'adresse est modifiable** : paramètres d'URL, pages cachées, `robots.txt`…
- Les **outils de développement** (inspecteur, cookies, localStorage) font partie du jeu.
- Certains bâtiments sont **fermés** au départ. Ils s'ouvrent quand tu valides le bon flag dans le **carnet d'enquête**.
- Les failles s'enchaînent : ce que tu trouves dans un bâtiment ouvre le suivant.

## Les bâtiments

| Bâtiment | Thème de la faille |
|---|---|
| Office de Tourisme | Reconnaissance, code source |
| Boulangerie Au Pain Doré | IDOR |
| Mairie | Identifiants exposés, contrôle d'accès côté client |
| Bibliothèque | Injection SQL |
| Banque du Port | Récupération de compte faible, logique métier |
| Commissariat | Encodage, XSS |
| Radio Ville-Port FM | JWT |
| Le Phare (bonus) | Morse |

**12 flags** au format `VP{...}`. Chaque flag du carnet a un indice si tu bloques.

## Compétences travaillées

Lecture du code source · manipulation d'URL · OWASP Top 10 (A01 contrôle d'accès, A03 injection, A07 authentification) · cookies et stockage navigateur · base64 / base64url · structure d'un JWT.

## Technique

HTML, CSS et JavaScript, sans dépendance ni serveur. Les « serveurs » vulnérables sont simulés côté navigateur : c'est un terrain d'entraînement, **aucune vraie cible n'est attaquée**. La progression est enregistrée dans le `localStorage` (bouton « Réinitialiser » dans le carnet).

```
index.html      carte + navigateur simulé + carnet
css/style.css   style de la carte et thème de chaque site
js/data.js      flags (encodés), indices, verrous des bâtiments
js/sites.js     le contenu et les failles de chaque bâtiment
js/app.js       moteur : navigation, état, carnet
```

---
Projet réalisé par Benjamin Vincenti — étudiant en cybersécurité à Guardia Cyber School.
