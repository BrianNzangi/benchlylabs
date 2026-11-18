<?php

namespace App\Http\Controllers\Tools\Pdf;

use App\Actions\Tools\Pdf\InspectPdfForSplit;
use App\Http\Controllers\Controller;
use App\Http\Requests\Tools\Pdf\InspectProtectPdfRequest;
use App\Services\Pdf\Exceptions\EncryptedPdfException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;

final class ProtectPdfInspectionController extends Controller
{
    public function __invoke(InspectProtectPdfRequest $request, InspectPdfForSplit $inspect): RedirectResponse
    {
        try {
            $result = $inspect->handle($request->pdf(), $request->inspection(), 'This PDF is already password protected.', toolKey: 'protect-pdf');
        } catch (EncryptedPdfException $exception) {
            throw ValidationException::withMessages(['file' => $exception->getMessage()]);
        }

        return back()->with('protectInspection', $result->jsonSerialize());
    }
}
