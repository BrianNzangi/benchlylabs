<?php

namespace App\Http\Requests\Tools\Pdf;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class ProcessPageNumbersPdfRequest extends FormRequest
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
            'starting_number' => ['required', 'integer', 'between:1,999999'],
            'format' => ['required', Rule::in(['number', 'page-number', 'number-of-total', 'page-number-of-total'])],
            'position' => ['required', Rule::in(['top-left', 'top-center', 'top-right', 'bottom-left', 'bottom-center', 'bottom-right'])],
            'font_size' => ['required', 'integer', Rule::in([8, 10, 12, 14, 16])],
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
        return ['starting_number.between' => 'Enter a valid starting page number.', 'starting_number.integer' => 'Enter a valid starting page number.'];
    }
}
