<?php

namespace App\Http\Controllers\Tools\Pdf;

use App\Actions\Tools\Pdf\InspectPdfForSplit;
use App\Http\Controllers\Controller;
use App\Http\Requests\Tools\Pdf\InspectDeletePagesPdfRequest;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;

class DeletePagesPdfInspectionController extends Controller
{
    public function __invoke(InspectDeletePagesPdfRequest $request, InspectPdfForSplit $inspect): RedirectResponse
    {
        try {
            $result = $inspect->handle($request->pdf(), $request->inspection(), 'This PDF is password protected. Unlock it before deleting pages.', toolKey: 'delete-pdf-pages');
        } catch (PdfProcessingException $exception) {
            throw ValidationException::withMessages(['file' => $exception->getMessage()]);
        }

        return back()->with('deletePagesInspection', $result->jsonSerialize());
    }
}
