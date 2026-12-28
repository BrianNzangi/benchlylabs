<?php

namespace App\Http\Controllers\Tools\Pdf;

use App\Actions\Tools\Pdf\UnlockPdf;
use App\Http\Controllers\Controller;
use App\Http\Requests\Tools\Pdf\UnlockPdfRequest;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;

final class UnlockPdfController extends Controller
{
    public function __invoke(UnlockPdfRequest $request, UnlockPdf $unlock): RedirectResponse
    {
        $data = $request->validated();
        try {
            $result = $unlock->handle($data['operation'], $data['capability'], $data['password'], $request->outputName());
        } catch (PdfProcessingException $e) {
            throw ValidationException::withMessages(['password' => $e->getMessage()]);
        }

        return back()->with('unlockResult', $result->jsonSerialize());
    }
}
