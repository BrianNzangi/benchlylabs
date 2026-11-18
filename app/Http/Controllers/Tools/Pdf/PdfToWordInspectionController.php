<?php

namespace App\Http\Controllers\Tools\Pdf;

use App\Actions\Tools\Pdf\InspectPdfForWord;
use App\Http\Controllers\Controller;
use App\Http\Requests\Tools\Pdf\InspectPdfToWordRequest;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;

final class PdfToWordInspectionController extends Controller
{
    public function __invoke(InspectPdfToWordRequest $request, InspectPdfForWord $inspect): RedirectResponse
    {
        try {
            $result = $inspect->handle($request->pdf(), $request->inspection());
        } catch (PdfProcessingException $e) {
            throw ValidationException::withMessages(['file' => $e->getMessage()]);
        }

        return back()->with('pdfToWordInspection', $result);
    }
}
