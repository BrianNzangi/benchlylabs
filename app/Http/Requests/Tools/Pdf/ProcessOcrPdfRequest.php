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
        return [
            'operation' => ['required', 'uuid'],
            'capability' => ['required', 'string', 'size:64', 'regex:/\A[A-Za-z0-9]+\z/'],
            'language' => ['required', Rule::in(array_keys(config('pdf.ocr.languages')))],
            'output_name' => ['nullable', 'string', 'max:100'],
            'page_mode' => ['nullable', Rule::in(['all', 'selected'])],
            'selected_pages' => ['nullable', 'string', 'max:1000', 'required_if:page_mode,selected'],
            'deskew' => ['boolean'],
            'rotate_pages' => ['boolean'],
        ];
    }

    public function outputName(): ?string
    {
        $name = trim((string) $this->string('output_name'));

        return $name !== '' ? $name : null;
    }

    public function pageMode(): string
    {
        $mode = (string) $this->string('page_mode');

        return in_array($mode, ['all', 'selected'], true) ? $mode : 'all';
    }

    public function selectedPages(): ?string
    {
        $value = trim((string) $this->string('selected_pages'));

        return $value !== '' ? $value : null;
    }
}
