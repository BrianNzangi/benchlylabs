<?php

namespace App\Http\Controllers\Tools\Pdf;

use App\Actions\Tools\Pdf\GeneratePdfDocument;
use App\Http\Controllers\Controller;
use App\Http\Requests\Tools\Pdf\CreatePdfRequest;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use App\Support\Pdf\CreatePdfDocument;
use App\Support\Pdf\Exceptions\InvalidCreatePdfDocumentException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\UploadedFile;
use Illuminate\Validation\ValidationException;
use JsonException;

final class CreatePdfController extends Controller
{
    public function __invoke(CreatePdfRequest $request, GeneratePdfDocument $generate): RedirectResponse
    {
        $data = $request->validated();

        try {
            $decoded = json_decode($data['document'], true, 64, JSON_THROW_ON_ERROR);
            if (! is_array($decoded)) {
                throw new InvalidCreatePdfDocumentException('The document payload is invalid.');
            }

            $document = CreatePdfDocument::fromArray($decoded);
            $uploaded = $request->file('images', []);
            $images = is_array($uploaded) ? array_values(array_filter($uploaded, fn (mixed $file): bool => $file instanceof UploadedFile)) : [];
            $result = $generate->handle($document, $images);
        } catch (JsonException) {
            throw ValidationException::withMessages(['document' => 'The document payload is invalid.']);
        } catch (InvalidCreatePdfDocumentException|PdfProcessingException $exception) {
            throw ValidationException::withMessages(['document' => $exception->getMessage()]);
        }

        return back()->with('createPdfResult', $result->jsonSerialize());
    }
}
