<?php

namespace App\Http\Controllers\Tools\Pdf;

use App\Actions\Tools\Pdf\ConvertPdfToJpg;
use App\Http\Controllers\Controller;
use App\Http\Requests\Tools\Pdf\ProcessPdfToJpgRequest;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;
use InvalidArgumentException;

final class PdfToJpgController extends Controller
{
    public function __invoke(ProcessPdfToJpgRequest $request, ConvertPdfToJpg $convert): RedirectResponse
    {
        $data = $request->validated();

        try {
            $result = $convert->handle($data['operation'], $data['capability'], $data['page_mode'], $data['selected_pages'] ?? null, $data['quality'], $request->outputName());
        } catch (PdfProcessingException|InvalidArgumentException $exception) {
            throw ValidationException::withMessages(['selected_pages' => $exception->getMessage()]);
        }

        return back()->with('pdfToJpgResult', $result->jsonSerialize());
    }
}
