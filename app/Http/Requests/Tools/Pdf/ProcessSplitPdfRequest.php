<?php

namespace App\Http\Requests\Tools\Pdf;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProcessSplitPdfRequest extends FormRequest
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
            'mode' => ['required', Rule::in(['extract', 'ranges', 'every'])],
            'selection' => ['nullable', 'string', 'max:1000', 'required_if:mode,extract'],
            'ranges' => ['nullable', 'array', 'required_if:mode,ranges', 'max:'.config('pdf.split.max_outputs')],
            'ranges.*.from' => ['required', 'integer', 'min:1'],
            'ranges.*.to' => ['required', 'integer', 'min:1'],
        ];
    }
}
