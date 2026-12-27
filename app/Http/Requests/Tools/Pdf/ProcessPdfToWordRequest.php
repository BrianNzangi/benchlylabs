<?php

namespace App\Http\Requests\Tools\Pdf;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class ProcessPdfToWordRequest extends FormRequest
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
            'language' => ['nullable', Rule::in(array_keys(config('pdf.ocr.languages')))],
            'output_format' => ['nullable', Rule::in(['docx', 'doc'])],
            'output_name' => ['nullable', 'string', 'max:100'],
        ];
    }

    public function outputFormat(): string
    {
        $format = (string) $this->string('output_format');

        return $format !== '' ? $format : 'docx';
    }

    public function outputName(): ?string
    {
        $name = trim((string) $this->string('output_name'));

        return $name !== '' ? $name : null;
    }
}
