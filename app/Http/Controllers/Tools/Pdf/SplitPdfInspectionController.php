<?php

namespace App\Http\Controllers\Tools\Pdf;

use App\Actions\Tools\Pdf\InspectPdfForSplit;
use App\Http\Controllers\Controller;
use App\Http\Requests\Tools\Pdf\InspectSplitPdfRequest;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;

class SplitPdfInspectionController extends Controller
{
    public function __invoke(InspectSplitPdfRequest $request, InspectPdfForSplit $inspect): RedirectResponse
    {
        try {
            $result = $inspect->handle($request->pdf(), $request->inspection());
        } catch (PdfProcessingException $exception) {
            throw ValidationException::withMessages(['file' => $exception->getMessage()]);
        }

        return back()->with('splitInspection', $result->jsonSerialize());
    }
}
