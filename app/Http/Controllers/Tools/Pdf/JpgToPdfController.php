<?php

namespace App\Http\Controllers\Tools\Pdf;

use App\Actions\Tools\Pdf\ConvertJpgToPdf;
use App\Http\Controllers\Controller;
use App\Http\Requests\Tools\Pdf\ProcessJpgToPdfRequest;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;

final class JpgToPdfController extends Controller
{
    public function __invoke(ProcessJpgToPdfRequest $request, ConvertJpgToPdf $convert): RedirectResponse
    {
        $data = $request->validated();
        try {
            $result = $convert->handle($data['operation'], $data['capability'], $data['order'], $data['page_size'], $data['orientation'], $request->outputName());
        } catch (PdfProcessingException $exception) {
            throw ValidationException::withMessages(['order' => $exception->getMessage()]);
        }

        return back()->with('jpgToPdfResult', $result->jsonSerialize());
    }
}
