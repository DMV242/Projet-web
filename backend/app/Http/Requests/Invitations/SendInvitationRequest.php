<?php

namespace App\Http\Requests\Invitations;

use App\Enums\Role;
use App\Support\EmailRules;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SendInvitationRequest extends FormRequest
{
    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'email' => EmailRules::forNewAddress(),
            'role' => ['sometimes', Rule::enum(Role::class)->only([Role::Member, Role::OrgAdmin])],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'email.unique' => 'Cette adresse a déjà un compte.',
        ];
    }
}
