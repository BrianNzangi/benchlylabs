<?php

namespace App\Http\Requests\Tools\Pdf;

use Illuminate\Foundation\Http\FormRequest;

final class CreatePdfRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'document' => ['required', 'string', 'max:'.config('pdf.create.max_payload_bytes')],
            'images' => ['nullable', 'array', 'max:'.config('pdf.create.max_images')],
            'images.*' => ['file', 'max:'.(config('pdf.create.max_image_size_mb') * 1024), 'mimetypes:image/jpeg,image/png'],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'document.required' => 'The document is empty.',
            'document.string' => 'The document payload is invalid.',
            'document.max' => 'The document is too large. Reduce its content and try again.',
            'images.max' => 'You can add up to '.config('pdf.create.max_images').' images.',
            'images.*.max' => 'Each image must be '.config('pdf.create.max_image_size_mb').' MB or smaller.',
            'images.*.mimetypes' => 'Use JPEG or PNG images only.',
            'images.*.file' => 'An image upload is invalid.',
        ];
    }
}
