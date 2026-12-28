<?php

namespace App\Http\Requests\Tools\Pdf;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class ProcessOcrPdfRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return ['operation' => ['required', 'uuid'], 'capability' => ['required', 'string', 'size:64', 'regex:/\A[A-Za-z0-9]+\z/'], 'language' => ['required', Rule::in(array_keys(config('pdf.ocr.languages')))], 'output_name' => ['nullable', 'string', 'max:100']];
    }

    public function outputName(): ?string
    {
        $name = trim((string) $this->string('output_name'));

        return $name !== '' ? $name : null;
    }
}
