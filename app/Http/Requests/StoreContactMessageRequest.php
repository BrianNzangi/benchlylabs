<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class StoreContactMessageRequest extends FormRequest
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
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'string', 'email:rfc', 'max:254'],
            'subject' => ['required', 'string', 'max:160', Rule::in(array_values((array) config('contact.subjects')))],
            'message' => ['required', 'string', 'max:5000'],
            'consent' => ['required', 'accepted'],
            'website' => ['nullable', 'string', 'max:255'],
            'started_at' => ['required', 'integer'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'consent.accepted' => 'Please agree to the privacy policy before sending your message.',
            'subject.in' => 'Choose one of the available subjects.',
        ];
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'name' => trim((string) preg_replace('/\s+/u', ' ', $this->string('name')->toString())),
            'email' => Str::lower(trim($this->string('email')->toString())),
            'subject' => trim($this->string('subject')->toString()),
            'message' => trim($this->string('message')->toString()),
        ]);
    }
}
