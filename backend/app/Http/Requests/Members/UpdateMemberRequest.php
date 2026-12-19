<?php

namespace App\Http\Requests\Members;

use App\Enums\Role;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateMemberRequest extends FormRequest
{
    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'is_active' => ['required_without:role', 'boolean'],
            'role' => ['required_without:is_active', Rule::enum(Role::class)->only([Role::Member, Role::OrgAdmin])],
        ];
    }
}
