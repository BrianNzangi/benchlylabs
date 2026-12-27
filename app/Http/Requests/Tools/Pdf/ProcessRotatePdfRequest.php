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
            'scope' => ['nullable', 'required_without:rotations', Rule::in(['all', 'selected'])],
            'rotation' => ['nullable', 'required_without:rotations', Rule::in(['clockwise', 'counterclockwise', 'half-turn'])],
            'selection' => ['nullable', 'string', 'max:1000', 'required_if:scope,selected'],
            'rotations' => ['nullable', 'array', 'min:1', 'max:1000'],
            'rotations.*' => ['required', Rule::in(['clockwise', 'counterclockwise', 'half-turn'])],
            'output_name' => ['nullable', 'string', 'max:100'],
        ];
    }

    public function outputName(): ?string
    {
        $name = trim((string) $this->string('output_name'));

        return $name !== '' ? $name : null;
    }
}
