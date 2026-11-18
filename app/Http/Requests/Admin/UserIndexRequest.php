<?php

namespace App\Http\Requests\Admin;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UserIndexRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()?->is_admin === true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'search' => ['nullable', 'string', 'max:100'],
            'verification' => ['nullable', Rule::in(['all', 'verified', 'unverified'])],
            'plan' => ['nullable', Rule::in(['all', 'free', 'pro'])],
            'sort' => ['nullable', Rule::in(['newest', 'oldest'])],
            'page' => ['nullable', 'integer', 'min:1'],
        ];
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'search' => trim($this->string('search')->toString()),
            'verification' => $this->string('verification', 'all')->toString(),
            'plan' => $this->string('plan', 'all')->toString(),
            'sort' => $this->string('sort', 'newest')->toString(),
        ]);
    }
}
