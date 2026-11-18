<?php

namespace App\Http\Controllers\Tools\Pdf;

use App\Actions\Tools\Pdf\InspectJpgToPdf;
use App\Http\Controllers\Controller;
use App\Http\Requests\Tools\Pdf\InspectJpgToPdfRequest;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;

final class JpgToPdfInspectionController extends Controller
{
    public function __invoke(InspectJpgToPdfRequest $request, InspectJpgToPdf $inspect): RedirectResponse
    {
        try {
            $result = $inspect->handle($request->orderedFiles(), $request->inspections());
        } catch (PdfProcessingException $exception) {
            throw ValidationException::withMessages(['files' => $exception->getMessage()]);
        }

        return back()->with('jpgToPdfInspection', $result->jsonSerialize());
    }
}
