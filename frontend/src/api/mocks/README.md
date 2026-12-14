# Données fictives

Ce dossier remplace les API qui n'existent pas encore (spec #67). Chaque donnée a son schéma Zod, comme une vraie réponse.

Quand une API est prête, son hook généré remplace le fichier d'ici. Le dossier disparaît avec #79.

## Voir chaque cas du chat

Un mot dans la question suffit :

| Mot | Cas |
|-----|-----|
| `congélateur` | Rien trouvé dans les documents |
| `panne` | IA indisponible, puis réponse avec « Réessayer » |
| `épuiser` | Crédits épuisés, jusqu'à la fermeture de l'onglet |

Les trois questions proposées ont une vraie réponse. Les autres reçoivent une réponse d'exemple.

## Voir chaque cas des documents

Un mot dans le nom du fichier déposé suffit :

| Mot | Cas |
|-----|-----|
| `panne` | L'envoi échoue |
| `scan` | L'analyse échoue, puis réussit avec « Relancer l'analyse » |

Chaque utilisateur a son entreprise d'exemple, jusqu'à la fermeture de l'onglet. Dans la console du navigateur, avec l'identifiant de l'utilisateur à la place de `1` :

| Commande | Cas |
|----------|-----|
| `sessionStorage.setItem('nexora.mocks.documents.1', '[]')` | Listes vides |
| `sessionStorage.setItem('nexora.mocks.documents.1', 'panne')` | Erreur de chargement |
| `sessionStorage.removeItem('nexora.mocks.documents.1')` | Retour aux exemples |

## Voir chaque cas des crédits

Chaque entreprise a son compte d'exemple, jusqu'à la fermeture de l'onglet. Chaque réponse du chat s'ajoute à la consommation du jour. Avec l'identifiant de l'entreprise à la place de `1` :

| Commande | Cas |
|----------|-----|
| `sessionStorage.setItem('nexora.mocks.credits.1', '{"balance":0,"usages":[],"purchases":[]}')` | Compte neuf |
| `sessionStorage.setItem('nexora.mocks.credits.1', 'panne')` | Erreur de chargement |
| `sessionStorage.removeItem('nexora.mocks.credits.1')` | Retour à l'exemple |
| `sessionStorage.setItem('nexora.mocks.credits.refus', '1')` | Paiement refusé, jusqu'au `removeItem` |
