<?php

namespace App\Http\Controllers\Tools\Pdf;

use App\Actions\Tools\Pdf\ConvertWordToPdf;
use App\Http\Controllers\Controller;
use App\Http\Requests\Tools\Pdf\ProcessWordToPdfRequest;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;

final class WordToPdfController extends Controller
{
    public function __invoke(ProcessWordToPdfRequest $request, ConvertWordToPdf $convert): RedirectResponse
    {
        try {
            $result = $convert->handle($request->string('operation')->toString(), $request->string('capability')->toString(), $request->outputName());
        } catch (PdfProcessingException $exception) {
            throw ValidationException::withMessages(['conversion' => $exception->getMessage()]);
        }

        return back()->with('wordToPdfResult', $result);
    }
}
