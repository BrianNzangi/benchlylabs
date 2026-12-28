<?php

namespace App\Http\Controllers\Tools\Pdf;

use App\Actions\Tools\Pdf\OcrPdf;
use App\Http\Controllers\Controller;
use App\Http\Requests\Tools\Pdf\ProcessOcrPdfRequest;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;

final class OcrPdfController extends Controller
{
    public function __invoke(ProcessOcrPdfRequest $request, OcrPdf $ocr): RedirectResponse
    {
        try {
            $result = $ocr->handle(
                $request->string('operation')->toString(),
                $request->string('capability')->toString(),
                $request->string('language')->toString(),
                $request->outputName(),
                $request->pageMode(),
                $request->selectedPages(),
                $request->boolean('deskew'),
                $request->boolean('rotate_pages'),
            );
        } catch (PdfProcessingException $e) {
            throw ValidationException::withMessages([$request->pageMode() === 'selected' ? 'selected_pages' : 'language' => $e->getMessage()]);
        }

        return back()->with('ocrPdfResult', $result);
    }
}
