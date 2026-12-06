<?php

namespace App\Http\Requests;

use App\Models\ToolFeedback;
use App\Support\Tools\ToolRegistry;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreToolFeedbackRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'tool' => ['required', 'string', 'max:64', Rule::in(app(ToolRegistry::class)->all()->pluck('id')->all())],
            'rating' => ['required', 'integer', 'between:'.ToolFeedback::RATING_MIN.','.ToolFeedback::RATING_MAX],
            'comment' => ['nullable', 'string', 'max:1000'],
            'website' => ['nullable', 'string', 'max:255'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'tool.in' => 'Choose a valid tool.',
            'rating.between' => 'Choose a rating between 1 and 5.',
        ];
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'tool' => trim($this->string('tool')->toString()),
            'comment' => trim($this->string('comment')->toString()),
        ]);
    }
}
