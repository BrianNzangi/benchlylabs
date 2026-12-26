<?php

namespace App\Http\Controllers\Tools\Documents;

use App\Actions\Tools\Documents\RenderBusinessDocument;
use App\Http\Controllers\Controller;
use App\Http\Requests\Tools\Documents\RenderDocumentRequest;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use App\Support\Documents\BusinessDocument;
use App\Support\Documents\Exceptions\InvalidBusinessDocumentException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\UploadedFile;
use Illuminate\Validation\ValidationException;
use JsonException;

final class RenderDocumentController extends Controller
{
    public function __invoke(RenderDocumentRequest $request, RenderBusinessDocument $render): RedirectResponse
    {
        $data = $request->validated();

        try {
            $decoded = json_decode($data['document'], true, 64, JSON_THROW_ON_ERROR);
            $document = BusinessDocument::fromArray($decoded);

            $logo = $request->file('logo');
            $result = $render->handle($document, $logo instanceof UploadedFile ? $logo : null);
        } catch (JsonException) {
            throw ValidationException::withMessages(['document' => 'The document payload is invalid.']);
        } catch (InvalidBusinessDocumentException|PdfProcessingException $exception) {
            throw ValidationException::withMessages(['document' => $exception->getMessage()]);
        }

        return back()->with('documentResult', $result->jsonSerialize());
    }
}
