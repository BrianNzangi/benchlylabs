<?php

namespace App\Http\Requests\Tools\Pdf;

use Illuminate\Foundation\Http\FormRequest;

final class UnlockPdfRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return ['operation' => ['required', 'uuid'], 'capability' => ['required', 'string', 'size:64', 'regex:/\A[A-Za-z0-9]+\z/'], 'password' => ['required', 'string', 'max:128', 'not_regex:/[\x00\r\n]/']];
    }

    public function messages(): array
    {
        return ['password.not_regex' => 'The password may not contain line breaks or null bytes.'];
    }
}
