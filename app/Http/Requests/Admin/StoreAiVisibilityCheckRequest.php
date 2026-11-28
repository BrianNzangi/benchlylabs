<?php

namespace App\Http\Requests\Admin;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreAiVisibilityCheckRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->is_admin === true;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'engine' => ['required', Rule::in((array) config('analytics.ai_visibility_engines'))],
            'prompt' => ['required', 'string', 'max:500'],
            'checked_on' => ['required', 'date'],
            'brand_cited' => ['boolean'],
            'cited_domains' => ['nullable', 'string', 'max:2000'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ];
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'brand_cited' => $this->boolean('brand_cited'),
        ]);
    }
}
