<?php

namespace App\Http\Requests\Tools\Pdf;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class ProcessWatermarkPdfRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'operation' => ['required', 'uuid'],
            'capability' => ['required', 'string', 'size:64', 'regex:/\A[A-Za-z0-9]+\z/'],
            'scope' => ['required', Rule::in(['all', 'selected'])],
            'selection' => ['nullable', 'string', 'max:1000', 'required_if:scope,selected'],
            'text' => ['required', 'string', 'max:'.config('pdf.watermark.max_text_length'), 'regex:/\A[\x20-\x7E]+\z/'],
            'position' => ['required', Rule::in(['center', 'top-left', 'top-center', 'top-right', 'bottom-left', 'bottom-center', 'bottom-right'])],
            'rotation' => ['required', 'integer', Rule::in([-45, 0, 45])],
            'font_size' => ['required', 'integer', Rule::in([24, 36, 48, 60, 72])],
            'opacity' => ['required', 'numeric', Rule::in([0.15, 0.25, 0.4, 0.6, 0.8])],
            'output_name' => ['nullable', 'string', 'max:100'],
        ];
    }

    public function outputName(): ?string
    {
        $name = trim((string) $this->string('output_name'));

        return $name !== '' ? $name : null;
    }

    public function messages(): array
    {
        return [
            'text.required' => 'Enter watermark text.',
            'text.max' => 'Watermark text is too long.',
            'text.regex' => 'Use printable English letters, numbers, spaces, and punctuation only.',
        ];
    }
}
