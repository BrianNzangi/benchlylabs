<?php

namespace App\Http\Requests\Tools\Pdf;

use Illuminate\Foundation\Http\FormRequest;

final class ProtectPdfRequest extends FormRequest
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
            'password' => ['required', 'string', 'min:8', 'max:128', 'not_regex:/[\x00\r\n]/', 'same:password_confirmation'],
            'password_confirmation' => ['required', 'string'],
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
            'password.same' => 'The passwords do not match.',
            'password.not_regex' => 'The password may not contain line breaks or null bytes.',
        ];
    }
}
