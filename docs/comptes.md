# Utiliser les comptes dans une autre fonctionnalité

Pour l'équipe : comment rattacher des documents, des conversations ou des crédits à un compte. Le vocabulaire est dans [`GLOSSARY.md`](../GLOSSARY.md).

## Protéger une route

Place la route dans le groupe `EnsureTwoFactorIsSetUp` de `backend/routes/api.php`. Sans token, la réponse est 401. Elle est 403 si le compte ou l'entreprise est désactivé, ou si l'entreprise impose une double authentification que l'utilisateur n'a pas encore configurée.

Ajoute ensuite le droit nécessaire :

```php
Route::get('/documents', [DocumentController::class, 'index'])->middleware('can:documents.read');
```

| Contrôle | Qui passe |
|----------|-----------|
| `can:documents.read`, `can:billing.write`… (voir `App\Enums\Permission`) | l'admin d'entreprise, et les membres qui ont ce droit |
| `can:administer-organization` | l'admin d'entreprise |
| `can:administer-platform` | l'admin de plateforme |

Un nouveau membre reçoit `documents.read` et `documents.write`.

## Récupérer l'utilisateur connecté

```php
public function index(#[CurrentUser] User $user): AnonymousResourceCollection
{
    return DocumentResource::collection(
        Document::query()->where('organization_id', $user->organization_id)->paginate(),
    );
}
```

**Filtre toujours par `organization_id`.** Un élément d'une autre entreprise doit renvoyer 404, comme s'il n'existait pas. L'admin de plateforme n'a pas d'entreprise : son `organization_id` est `null`.

## Enregistrer une action dans le journal

L'énoncé impose de tracer, entre autres, le dépôt et la suppression d'un document, la requête à l'IA et l'achat de crédits. Ajoute ton action dans `App\Enums\ActivityAction`, puis une ligne là où elle a lieu, par exemple dans ton Action :

```php
public function __construct(private readonly ActivityLogger $activity) {}

$this->activity->record(ActivityAction::DocumentDeleted, $user, $document);
```

L'entreprise, l'adresse IP et la date sont remplies toutes seules. L'entreprise est celle de l'auteur ; pour un admin de plateforme, qui n'en a pas, c'est celle du compte ou de l'entreprise visé. Le journal ne garde que des identifiants : jamais de nom, d'e-mail, de contenu de document, ni de question posée à l'IA.

Si ton élément se supprime avec `SoftDeletes`, le journal continue de le retrouver.

Pour un changement de rôle ou de droits, le journal garde aussi l'ancienne et la nouvelle valeur. Donne-les en quatrième argument, sous forme de codes : `['from' => ['member'], 'to' => ['org_admin']]`.

## Effacer les données d'un compte supprimé

Quand un compte est supprimé, sa ligne reste dans `users` sous le nom « Utilisateur supprimé », pour que les factures et le journal y restent rattachés. Chaque module efface ses propres données en écoutant l'événement `AccountDeleting`. Laravel trouve tout seul les classes de `app/Listeners` :

```php
namespace App\Listeners;

class EraseDocuments
{
    public function handle(AccountDeleting $event): void
    {
        Document::query()->where('user_id', $event->user->id)->forceDelete();
    }
}
```

L'événement part pendant la transaction, avant que le compte perde son nom et son e-mail : si ton code lève une erreur, rien n'est supprimé en base. Un fichier, lui, ne revient pas. Efface-le après la transaction, avec `DB::afterCommit(fn () => Storage::delete($path))`.

## Tester

```php
$user = User::factory()->create();              // membre, dans sa propre entreprise
$admin = User::factory()->orgAdmin()->create(); // admin d'entreprise

$this->asUser($user)->getJson('/api/documents')->assertOk();
```

Teste aussi l'accès depuis une autre entreprise : deux `User::factory()->create()` donnent deux entreprises différentes.

## Se connecter à la main

Crée les comptes de test avec `docker compose exec backend php artisan db:seed`, puis :

```bash
curl -s localhost:8000/api/login -H 'Accept: application/json' -d email=alice@acme.test -d password=password
curl -s localhost:8000/api/me -H 'Accept: application/json' -H 'Authorization: Bearer <token>'
```

Les erreurs que le frontend doit reconnaître portent un `code`, par exemple `account_disabled` (voir `App\Enums\ErrorCode`).

## Dans le frontend

Les hooks générés envoient le token tout seuls. Une page connectée lit l'utilisateur ainsi :

```tsx
const user = useCurrentUser()
```

Place sa route sous `<AppLayout>` dans `frontend/src/App.tsx` : elle reçoit le menu et la barre du haut. Le droit nécessaire se déclare dans `frontend/src/navigation.ts`, où les pages prévues ont déjà leur entrée. Sans ce droit, l'entrée disparaît du menu et la page affiche « Accès refusé ».

Si le token expire ou si le compte est désactivé, l'utilisateur revient à la connexion.

Une erreur de l'API est une `ApiError` : `code` donne le motif, `fieldErrors` les messages par champ.
