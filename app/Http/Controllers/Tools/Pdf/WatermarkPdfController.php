<?php

namespace App\Http\Controllers\Tools\Pdf;

use App\Actions\Tools\Pdf\AddPdfWatermark;
use App\Http\Controllers\Controller;
use App\Http\Requests\Tools\Pdf\ProcessWatermarkPdfRequest;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;

class WatermarkPdfController extends Controller
{
    /**
     * Handle the incoming request.
     */
    public function __invoke(ProcessWatermarkPdfRequest $request, AddPdfWatermark $add): RedirectResponse
    {
        $data = $request->validated();
        try {
            $result = $add->handle($data['operation'], $data['capability'], $data['scope'], $data['selection'] ?? null, trim($data['text']), $data['position'], $data['rotation'], $data['font_size'], (float) $data['opacity'], $request->outputName());
        } catch (PdfProcessingException $exception) {
            throw ValidationException::withMessages(['watermark' => $exception->getMessage()]);
        }

        return back()->with('watermarkResult', $result->jsonSerialize());
    }
}
