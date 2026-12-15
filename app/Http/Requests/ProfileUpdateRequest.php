<?php

namespace App\Http\Requests;

use App\Models\User;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProfileUpdateRequest extends FormRequest
{
    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'nom' => ['required_without:name', 'nullable', 'string', 'max:80'],
            'prenom' => ['required_without:name', 'nullable', 'string', 'max:80'],
            'name' => ['required_without_all:nom,prenom', 'nullable', 'string', 'max:255'],
            'telephone' => ['nullable', 'string', 'max:25'],
            'photo_url' => ['nullable', 'string', 'max:255'],
            'email' => [
                Rule::requiredIf($this->user()->canEditOwnEmail()),
                'filled',
                'string',
                'lowercase',
                'email',
                'max:150',
                Rule::unique(User::class)->ignore($this->user()->id),
            ],
        ];
    }
}
