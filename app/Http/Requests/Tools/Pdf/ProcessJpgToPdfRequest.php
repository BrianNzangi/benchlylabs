<?php

namespace App\Http\Requests\Tools\Pdf;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class ProcessJpgToPdfRequest extends FormRequest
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
            'order' => ['required', 'array', 'min:1', 'max:'.config('pdf.jpg_to_pdf.max_images')],
            'order.*' => ['required', 'string', 'distinct', 'regex:/\Aimage-[1-9][0-9]*\z/'],
            'page_size' => ['required', Rule::in(['fit', 'a4', 'letter'])],
            'orientation' => ['required', Rule::in(['auto', 'portrait', 'landscape'])],
            'output_name' => ['nullable', 'string', 'max:100'],
            'width' => ['prohibited'],
            'height' => ['prohibited'],
            'dpi' => ['prohibited'],
            'margin' => ['prohibited'],
        ];
    }

    public function outputName(): ?string
    {
        $name = trim((string) $this->string('output_name'));

        return $name !== '' ? $name : null;
    }
}
