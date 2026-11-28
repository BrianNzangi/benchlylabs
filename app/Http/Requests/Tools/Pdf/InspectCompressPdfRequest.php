<?php

namespace App\Http\Requests\Tools\Pdf;

use App\Rules\ValidPdf;
use App\Services\Pdf\PdfInspection;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\UploadedFile;
use LogicException;

final class InspectCompressPdfRequest extends FormRequest
{
    private ?ValidPdf $pdfRule = null;

    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $this->pdfRule ??= app(ValidPdf::class);

        return ['file' => ['required', 'file', 'mimetypes:application/pdf,application/x-pdf', 'max:'.(config('tools.max_upload_size_mb') * 1024), $this->pdfRule]];
    }

    public function pdf(): UploadedFile
    {
        return $this->file('file');
    }

    public function inspection(): PdfInspection
    {
        return $this->pdfRule?->inspection() ?? throw new LogicException('A validated PDF inspection is missing.');
    }
}
