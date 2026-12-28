<?php

namespace App\Http\Controllers\Tools\Pdf;

use App\Actions\Tools\Pdf\DeletePdfPages;
use App\Http\Controllers\Controller;
use App\Http\Requests\Tools\Pdf\ProcessDeletePagesPdfRequest;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;

class DeletePagesPdfController extends Controller
{
    public function __invoke(ProcessDeletePagesPdfRequest $request, DeletePdfPages $delete): RedirectResponse
    {
        $data = $request->validated();
        try {
            $result = $delete->handle($data['operation'], $data['capability'], $data['selection'], $request->outputName());
        } catch (PdfProcessingException $exception) {
            throw ValidationException::withMessages(['selection' => $exception->getMessage()]);
        }

        return back()->with('deletePagesResult', $result->jsonSerialize());
    }
}
