<?php

namespace App\Http\Controllers\Tools\Pdf;

use App\Actions\Tools\Pdf\SplitPdf;
use App\Http\Controllers\Controller;
use App\Http\Requests\Tools\Pdf\ProcessSplitPdfRequest;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;

class SplitPdfController extends Controller
{
    public function __invoke(ProcessSplitPdfRequest $request, SplitPdf $split): RedirectResponse
    {
        $data = $request->validated();
        try {
            $result = $split->handle($data['operation'], $data['capability'], $data['mode'], $data['selection'] ?? null, $data['ranges'] ?? [], $data['parts'] ?? [], $request->outputName());
        } catch (PdfProcessingException $exception) {
            throw ValidationException::withMessages(['split' => $exception->getMessage()]);
        }

        return back()->with('splitResult', $result->jsonSerialize());
    }
}
