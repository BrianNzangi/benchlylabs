<?php

namespace App\Http\Requests\Tools\Documents;

use Illuminate\Foundation\Http\FormRequest;

final class RenderDocumentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'document' => ['required', 'string', 'max:'.config('documents.generation.max_payload_bytes')],
            'logo' => ['nullable', 'file', 'max:'.(config('documents.generation.max_logo_size_mb') * 1024), 'mimetypes:image/jpeg,image/png,image/webp'],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'document.required' => 'The document is empty.',
            'document.string' => 'The document payload is invalid.',
            'document.max' => 'The document is too large. Reduce its content and try again.',
            'logo.file' => 'The logo upload is invalid.',
            'logo.max' => 'The logo must be '.config('documents.generation.max_logo_size_mb').' MB or smaller.',
            'logo.mimetypes' => 'Use a JPEG, PNG or WebP logo.',
        ];
    }
}
