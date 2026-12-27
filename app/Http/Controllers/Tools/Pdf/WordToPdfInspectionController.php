<?php

namespace App\Http\Controllers\Tools\Pdf;

use App\Actions\Tools\Pdf\InspectWordForPdf;
use App\Http\Controllers\Controller;
use App\Http\Requests\Tools\Pdf\InspectWordToPdfRequest;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;

final class WordToPdfInspectionController extends Controller
{
    public function __invoke(InspectWordToPdfRequest $request, InspectWordForPdf $inspect): RedirectResponse
    {
        try {
            $result = $inspect->handle($request->orderedFiles(), $request->inspections());
        } catch (PdfProcessingException $exception) {
            throw ValidationException::withMessages(['files' => $exception->getMessage()]);
        }

        return back()->with('wordToPdfInspection', $result);
    }
}
