<?php

namespace Tests\Feature;

use Illuminate\Support\Arr;
use Tests\TestCase;

class FrenchValidationTest extends TestCase
{
    public function test_a_refused_form_answers_in_french_with_readable_field_names(): void
    {
        app()->setLocale('fr');

        $this->postJson('/api/login', ['email' => 'alice'])->assertUnprocessable()
            ->assertExactJson([
                'message' => 'Le champ adresse e-mail doit être une adresse e-mail valide. (et 1 autre erreur)',
                'errors' => [
                    'email' => ['Le champ adresse e-mail doit être une adresse e-mail valide.'],
                    'password' => ['Le champ mot de passe est obligatoire.'],
                ],
            ]);

        $this->postJson('/api/register')->assertUnprocessable()
            ->assertJsonPath('message', 'Le champ nom de l’entreprise est obligatoire. (et 3 autres erreurs)');
    }

    public function test_every_rule_of_laravel_has_a_french_message_with_the_same_values(): void
    {
        $english = $this->messages(base_path('vendor/laravel/framework/src/Illuminate/Translation/lang/en/validation.php'));
        $french = $this->messages(lang_path('fr/validation.php'));

        $this->assertSame($english, $french);
    }

    /**
     * Placeholders of each message, for example "between.string" => [":attribute", ":max", ":min"].
     *
     * @return array<string, list<string>>
     */
    private function messages(string $path): array
    {
        $messages = Arr::dot(Arr::except(require $path, ['custom', 'attributes']));
        ksort($messages);

        return array_map(function (string $message): array {
            preg_match_all('/:[a-z]+/', $message, $matches);

            return array_values(Arr::sort(array_unique($matches[0])));
        }, $messages);
    }
}
