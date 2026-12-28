<?php

namespace App\Http\Controllers\Tools\Pdf;

use App\Actions\Tools\Pdf\ProtectPdf;
use App\Http\Controllers\Controller;
use App\Http\Requests\Tools\Pdf\ProtectPdfRequest;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;

final class ProtectPdfController extends Controller
{
    public function __invoke(ProtectPdfRequest $request, ProtectPdf $protect): RedirectResponse
    {
        $data = $request->validated();
        try {
            $result = $protect->handle($data['operation'], $data['capability'], $data['password'], $request->outputName());
        } catch (PdfProcessingException $exception) {
            throw ValidationException::withMessages(['password' => $exception->getMessage()]);
        }

        return back()->with('protectResult', $result->jsonSerialize());
    }
}
