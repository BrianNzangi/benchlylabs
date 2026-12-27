<?php

namespace App\Http\Controllers\Tools\Pdf;

use App\Actions\Tools\Pdf\AddPdfPageNumbers;
use App\Http\Controllers\Controller;
use App\Http\Requests\Tools\Pdf\ProcessPageNumbersPdfRequest;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;

final class PageNumbersPdfController extends Controller
{
    public function __invoke(ProcessPageNumbersPdfRequest $request, AddPdfPageNumbers $add): RedirectResponse
    {
        $data = $request->validated();
        try {
            $result = $add->handle($data['operation'], $data['capability'], $data['scope'], $data['selection'] ?? null, $data['starting_number'], $data['format'], $data['position'], $data['font_size'], $request->outputName());
        } catch (PdfProcessingException $exception) {
            throw ValidationException::withMessages(['page_numbers' => $exception->getMessage()]);
        }

        return back()->with('pageNumbersResult', $result->jsonSerialize());
    }
}
