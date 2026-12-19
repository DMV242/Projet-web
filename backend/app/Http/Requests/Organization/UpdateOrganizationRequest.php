<?php

namespace App\Http\Requests\Organization;

use Illuminate\Foundation\Http\FormRequest;

class UpdateOrganizationRequest extends FormRequest
{
    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'name' => ['required_without:require_two_factor', 'string', 'max:255'],
            'require_two_factor' => ['required_without:name', 'boolean'],
        ];
    }
}
