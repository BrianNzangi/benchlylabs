<?php

namespace App\Http\Requests\Tools\Pdf;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProcessRotatePdfRequest extends FormRequest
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
            'rotation' => ['required', Rule::in(['clockwise', 'counterclockwise', 'half-turn'])],
            'selection' => ['nullable', 'string', 'max:1000', 'required_if:scope,selected'],
        ];
    }
}
