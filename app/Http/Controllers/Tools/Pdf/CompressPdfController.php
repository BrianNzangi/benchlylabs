<?php

namespace App\Http\Controllers\Tools\Pdf;

use App\Actions\Tools\Pdf\CompressPdf;
use App\Http\Controllers\Controller;
use App\Http\Requests\Tools\Pdf\ProcessCompressPdfRequest;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;

final class CompressPdfController extends Controller
{
    public function __invoke(ProcessCompressPdfRequest $request, CompressPdf $compress): RedirectResponse
    {
        try {
            $result = $compress->handle($request->string('operation')->toString(), $request->string('capability')->toString(), $request->string('compression_level')->toString(), $request->outputName());
        } catch (PdfProcessingException $exception) {
            throw ValidationException::withMessages(['compression_level' => $exception->getMessage()]);
        }

        return back()->with('compressPdfResult', $result->jsonSerialize());
    }
}
