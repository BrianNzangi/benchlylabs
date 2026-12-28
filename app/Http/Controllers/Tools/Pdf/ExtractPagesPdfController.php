<?php

namespace App\Http\Controllers\Tools\Pdf;

use App\Actions\Tools\Pdf\ExtractPdfPages;
use App\Http\Controllers\Controller;
use App\Http\Requests\Tools\Pdf\ProcessExtractPagesPdfRequest;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;

class ExtractPagesPdfController extends Controller
{
    public function __invoke(ProcessExtractPagesPdfRequest $request, ExtractPdfPages $extract): RedirectResponse
    {
        $data = $request->validated();
        try {
            $result = $extract->handle($data['operation'], $data['capability'], $data['selection'], $request->outputName());
        } catch (PdfProcessingException $exception) {
            throw ValidationException::withMessages(['selection' => $exception->getMessage()]);
        }

        return back()->with('extractPagesResult', $result->jsonSerialize());
    }
}
