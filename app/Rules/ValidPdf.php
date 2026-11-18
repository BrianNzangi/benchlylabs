<?php

namespace App\Rules;

use App\Services\Pdf\Exceptions\PdfProcessingException;
use App\Services\Pdf\PdfInspection;
use App\Services\Pdf\PdfInspector;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Http\UploadedFile;
use Illuminate\Translation\PotentiallyTranslatedString;

final class ValidPdf implements ValidationRule
{
    private ?PdfInspection $inspection = null;

    public function __construct(private readonly PdfInspector $inspector) {}

    /**
     * Run the validation rule.
     *
     * @param  Closure(string, ?string=): PotentiallyTranslatedString  $fail
     */
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! $value instanceof UploadedFile || ! $value->isValid()) {
            $fail('The :attribute must be a successfully uploaded PDF.');

            return;
        }

        try {
            $this->inspection = $this->inspector->inspect($value->getRealPath());
        } catch (PdfProcessingException $exception) {
            $fail($exception->getMessage());
        }
    }

    public function inspection(): ?PdfInspection
    {
        return $this->inspection;
    }
}
