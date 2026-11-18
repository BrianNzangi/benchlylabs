<?php

namespace App\Http\Controllers\Tools\Pdf;

use App\Actions\Tools\Pdf\InspectPdfForSplit;
use App\Http\Controllers\Controller;
use App\Http\Requests\Tools\Pdf\InspectRotatePdfRequest;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;

class RotatePdfInspectionController extends Controller
{
    public function __invoke(InspectRotatePdfRequest $request, InspectPdfForSplit $inspect): RedirectResponse
    {
        try {
            $result = $inspect->handle($request->pdf(), $request->inspection(), 'This PDF is password protected. Unlock it before rotating.', toolKey: 'rotate-pdf');
        } catch (PdfProcessingException $exception) {
            throw ValidationException::withMessages(['file' => $exception->getMessage()]);
        }

        return back()->with('rotateInspection', $result->jsonSerialize());
    }
}
