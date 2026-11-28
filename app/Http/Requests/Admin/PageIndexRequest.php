<?php

namespace App\Http\Requests\Admin;

use App\Enums\ContentStatus;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PageIndexRequest extends FormRequest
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
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', Rule::in([
                'all',
                ...array_map(fn (ContentStatus $status): string => $status->value, ContentStatus::cases()),
            ])],
            'sort' => ['nullable', Rule::in(['updated', 'oldest', 'title'])],
            'per_page' => ['nullable', 'integer', Rule::in([10, 20, 50])],
            'page' => ['nullable', 'integer', 'min:1'],
        ];
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'search' => trim($this->string('search')->toString()),
            'status' => $this->string('status', 'all')->toString(),
            'sort' => $this->string('sort', 'updated')->toString(),
            'per_page' => $this->filled('per_page') ? (int) $this->input('per_page') : 20,
        ]);
    }
}
