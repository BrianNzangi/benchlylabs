<?php

namespace App\Http\Controllers\Tools\Pdf;

use App\Actions\Tools\Pdf\RotatePdf;
use App\Http\Controllers\Controller;
use App\Http\Requests\Tools\Pdf\ProcessRotatePdfRequest;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;

class RotatePdfController extends Controller
{
    public function __invoke(ProcessRotatePdfRequest $request, RotatePdf $rotate): RedirectResponse
    {
        $data = $request->validated();
        try {
            $result = $rotate->handle($data['operation'], $data['capability'], $data['scope'] ?? 'all', $data['rotation'] ?? 'clockwise', $data['selection'] ?? null, $data['rotations'] ?? null, $request->outputName());
        } catch (PdfProcessingException $exception) {
            throw ValidationException::withMessages(['rotate' => $exception->getMessage()]);
        }

        return back()->with('rotateResult', $result->jsonSerialize());
    }
}
