<?php

namespace App\Http\Controllers\Tools\Pdf;

use App\Actions\Tools\Pdf\InspectPdfForOcr;
use App\Http\Controllers\Controller;
use App\Http\Requests\Tools\Pdf\InspectOcrPdfRequest;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;

final class OcrPdfInspectionController extends Controller
{
    public function __invoke(InspectOcrPdfRequest $request, InspectPdfForOcr $inspect): RedirectResponse
    {
        try {
            $result = $inspect->handle($request->pdf(), $request->inspection());
        } catch (PdfProcessingException $e) {
            throw ValidationException::withMessages(['file' => $e->getMessage()]);
        }

        return back()->with('ocrPdfInspection', $result);
    }
}
