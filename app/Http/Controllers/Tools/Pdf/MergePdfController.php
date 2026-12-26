<?php

namespace App\Http\Controllers\Tools\Pdf;

use App\Actions\Tools\Pdf\MergePdf;
use App\Http\Controllers\Controller;
use App\Http\Requests\Tools\Pdf\MergePdfRequest;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;

class MergePdfController extends Controller
{
    public function __invoke(MergePdfRequest $request, MergePdf $merge): RedirectResponse
    {
        try {
            $result = $merge->handle($request->orderedFiles(), $request->inspections(), $request->outputName());
        } catch (PdfProcessingException $exception) {
            throw ValidationException::withMessages(['files' => $exception->getMessage()]);
        }

        return back()->with('mergeResult', $result->jsonSerialize());
    }
}
