/* Ville-Port — données du jeu.
   Les flags sont légèrement encodés pour ne pas apparaître en clair dans le code.
   (Oui, un joueur déterminé peut les décoder : ce n'est pas le but du jeu !) */

const ENC = ["fXRyMHBfM2xsMXZfNF8zdW4zdm4zMWJ7UFY=","fXIwZDFfczNydHU0X3MzZF8zZG40bW0wY3tQVg==","fXN0bjRzczEwcmNfczNsX3NuNGRfdDFfdHMwcHtQVg==","fTNyMTRtXzNsMHJfMzFrMDBje1BW","fTFfbDRnM18xX3IwXzN2MXJwX3NkbjBme1BW","fTN1cTFsYnVwX3AwcnRfM3QzcmMzc19uMDF0czN1cXtQVg==","fTNyMTRubjAxbGwxbV9mMXQ0ZzNuX3RuM20zcjF2e1BW","fXRuM20zcmZmMWhjX251X3M0cF90czNfbl80NjNzNGJ7UFY=","fXR1MHRyNHBfM3NzNHBfcjBycjNuMF9nbTF7UFY=","fTNtMW40XzNkbjBtXzNsX3R1MHRfM24wbl9nbDR7UFY=","fTEwdF80X3RzM190cjBwXzNsbDF2e1BW","fTNzcjBtX24zXzNscjRwXzNyNGhwXzNse1BW"];

/* Décode le flag n° i (1 à 12) */
function F(i) {
  return decodeURIComponent(escape(atob(ENC[i - 1]))).split("").reverse().join("");
}

const FLAGS = [
  { id: 1,  site: "tourisme",     titre: "Code source bavard",        cat: "Reconnaissance",
    hint: "Les développeurs laissent parfois des notes là où les visiteurs ne regardent pas. Clic droit → Inspecter." },
  { id: 2,  site: "boulangerie",  titre: "Les commandes des autres",  cat: "IDOR",
    hint: "Ta commande a un numéro dans l'adresse. Et si tu regardais celle d'avant… ou la toute première ?" },
  { id: 3,  site: "mairie",       titre: "Espace agents",             cat: "Identifiants exposés",
    hint: "Quelqu'un à la mairie a la mauvaise habitude de noter son mot de passe partout, même sur une commande de viennoiseries." },
  { id: 4,  site: "mairie",       titre: "Monsieur le Maire",         cat: "Contrôle d'accès",
    hint: "Les robots ont droit à une liste de pages interdites. Et ton rôle est stocké… côté navigateur. Outils de dev → Application → Cookies." },
  { id: 5,  site: "bibliotheque", titre: "Fonds privé",               cat: "Injection SQL",
    hint: "La bibliothèque t'affiche la requête SQL qu'elle exécute. Une apostrophe bien placée et un commentaire SQL (--) changent tout." },
  { id: 6,  site: "banque",       titre: "Mot de passe oublié",       cat: "Récupération de compte faible",
    hint: "Tu ne connais pas le mot de passe du directeur, mais la réponse à sa question secrète traîne quelque part en ville." },
  { id: 7,  site: "banque",       titre: "Client Premium",            cat: "Logique métier",
    hint: "Le formulaire vérifie que tu ne dépenses pas plus que ton solde. Mais vérifie-t-il le signe du montant ?" },
  { id: 8,  site: "commissariat", titre: "Badge d'accès",             cat: "Encodage",
    hint: "Le badge trouvé dans le coffre ressemble à du charabia terminé par « == ». C'est un encodage, pas un chiffrement." },
  { id: 9,  site: "commissariat", titre: "La plainte piégée",         cat: "XSS",
    hint: "Les balises <script> sont filtrées. Mais une image qui n'existe pas peut déclencher du code avec onerror…" },
  { id: 10, site: "radio",        titre: "Jeton d'animateur",         cat: "JWT",
    hint: "Ton jeton est un JWT : en-tête.charge.signature, en base64url. Que se passe-t-il si l'algorithme vaut « none » ?" },
  { id: 11, site: "radio",        titre: "À l'antenne",               cat: "Objectif final",
    hint: "Une fois dans le studio, prends le micro et diffuse ton message à toute la ville." },
  { id: 12, site: "phare",        titre: "Le gardien du phare",       cat: "Bonus · Morse",
    hint: "Flash court = point, flash long = trait. Observe un cycle complet." }
];

/* Bâtiments fermés tant qu'un flag précis n'a pas été validé */
const LOCKS = { banque: 4, commissariat: 7, radio: 9 };

const SITE_NAMES = {
  tourisme: "Office de Tourisme", boulangerie: "Boulangerie Au Pain Doré", mairie: "Mairie",
  bibliotheque: "Bibliothèque municipale", banque: "Banque du Port", commissariat: "Commissariat",
  radio: "Radio Ville-Port FM", phare: "Le Phare"
};
