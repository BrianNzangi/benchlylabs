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
            'password' => ['required', 'string', 'min:8', 'max:128', 'same:password_confirmation'],
            'password_confirmation' => ['required', 'string'],
        ];
    }

    public function messages(): array
    {
        return ['password.same' => 'The passwords do not match.'];
    }
}
