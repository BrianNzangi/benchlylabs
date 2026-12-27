<?php

namespace App\Http\Controllers\Tools\Pdf;

use App\Actions\Tools\Pdf\ConvertPdfToWord;
use App\Http\Controllers\Controller;
use App\Http\Requests\Tools\Pdf\ProcessPdfToWordRequest;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;

final class PdfToWordController extends Controller
{
    public function __invoke(ProcessPdfToWordRequest $request, ConvertPdfToWord $convert): RedirectResponse
    {
        try {
            $result = $convert->handle(
                $request->string('operation')->toString(),
                $request->string('capability')->toString(),
                $request->filled('language') ? $request->string('language')->toString() : null,
                $request->outputFormat(),
                $request->outputName(),
            );
        } catch (PdfProcessingException $e) {
            throw ValidationException::withMessages(['conversion' => $e->getMessage()]);
        }

        return back()->with('pdfToWordResult', $result);
    }
}
