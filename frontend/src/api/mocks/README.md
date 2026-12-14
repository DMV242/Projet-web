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
