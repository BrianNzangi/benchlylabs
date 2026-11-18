<?php

namespace App\Http\Requests\Tools\Pdf;

use App\Rules\ValidPdf;
use App\Services\Pdf\PdfInspector;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class PdfUploadRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $maximumKilobytes = config('tools.max_upload_size_mb') * 1024;

        return [
            'files' => ['required', 'array', 'min:1', 'max:'.config('tools.max_files_per_operation')],
            'files.*' => ['required', 'file', 'mimetypes:application/pdf', 'max:'.$maximumKilobytes, new ValidPdf(app(PdfInspector::class))],
        ];
    }
}
