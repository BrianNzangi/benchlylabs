<?php

namespace App\Http\Requests\Tools\Pdf;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class ProcessCompressPdfRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return ['operation' => ['required', 'uuid'], 'capability' => ['required', 'string', 'size:64', 'regex:/\A[A-Za-z0-9]+\z/'], 'compression_level' => ['required', Rule::in(['balanced', 'strong', 'maximum'])]];
    }
}
