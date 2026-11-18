<?php

namespace App\Http\Controllers\Tools\Pdf;

use App\Actions\Tools\Pdf\InspectPdfForSplit;
use App\Http\Controllers\Controller;
use App\Http\Requests\Tools\Pdf\InspectUnlockPdfRequest;
use App\Services\Pdf\Exceptions\EncryptedPdfException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;

final class UnlockPdfInspectionController extends Controller
{
    public function __invoke(InspectUnlockPdfRequest $request, InspectPdfForSplit $inspect): RedirectResponse
    {
        try {
            $result = $inspect->handle($request->pdf(), $request->inspection(), 'This PDF is not password protected.', true, 'unlock-pdf');
        } catch (EncryptedPdfException $e) {
            throw ValidationException::withMessages(['file' => $e->getMessage()]);
        }

        return back()->with('unlockInspection', $result->jsonSerialize());
    }
}
