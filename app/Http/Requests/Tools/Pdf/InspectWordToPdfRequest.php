<?php

namespace App\Http\Requests\Tools\Pdf;

use App\Rules\ValidDocx;
use App\Services\Pdf\DocxInspection;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\UploadedFile;
use Illuminate\Validation\Rules\File;
use LogicException;

final class InspectWordToPdfRequest extends FormRequest
{
    private ?ValidDocx $docxRule = null;

    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $this->docxRule = app(ValidDocx::class);

        return ['file' => ['required', File::types(['docx'])->max(config('tools.max_upload_size_mb') * 1024), $this->docxRule]];
    }

    public function messages(): array
    {
        return ['file.mimes' => 'Only .docx Word documents are supported.'];
    }

    public function document(): UploadedFile
    {
        return $this->file('file');
    }

    public function inspection(): DocxInspection
    {
        return $this->docxRule?->inspection() ?? throw new LogicException('A validated DOCX inspection is missing.');
    }
}
