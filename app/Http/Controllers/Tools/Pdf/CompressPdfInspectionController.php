<?php

namespace App\Http\Controllers\Tools\Pdf;

use App\Actions\Tools\Pdf\InspectPdfForCompression;
use App\Http\Controllers\Controller;
use App\Http\Requests\Tools\Pdf\InspectCompressPdfRequest;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;

final class CompressPdfInspectionController extends Controller
{
    public function __invoke(InspectCompressPdfRequest $request, InspectPdfForCompression $inspect): RedirectResponse
    {
        try {
            $result = $inspect->handle($request->pdf(), $request->inspection());
        } catch (PdfProcessingException $exception) {
            throw ValidationException::withMessages(['file' => $exception->getMessage()]);
        }

        return back()->with('compressPdfInspection', $result->jsonSerialize());
    }
}
