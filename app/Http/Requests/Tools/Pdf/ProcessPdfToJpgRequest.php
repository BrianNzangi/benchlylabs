<?php

namespace App\Http\Requests\Tools\Pdf;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class ProcessPdfToJpgRequest extends FormRequest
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
            'page_mode' => ['required', Rule::in(['all', 'selected'])],
            'selected_pages' => [Rule::requiredIf($this->input('page_mode') === 'selected'), 'nullable', 'string', 'max:1000'],
            'quality' => ['required', Rule::in(['standard', 'high'])],
            'output_name' => ['nullable', 'string', 'max:100'],
            'dpi' => ['prohibited'],
            'jpeg_quality' => ['prohibited'],
            'width' => ['prohibited'],
            'height' => ['prohibited'],
        ];
    }

    public function outputName(): ?string
    {
        $name = trim((string) $this->string('output_name'));

        return $name !== '' ? $name : null;
    }
}
