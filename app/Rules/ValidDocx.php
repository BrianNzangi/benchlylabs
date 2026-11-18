<?php

namespace App\Rules;

use App\Services\Pdf\DocxInspection;
use App\Services\Pdf\DocxInspector;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

final class ValidDocx implements ValidationRule
{
    private ?DocxInspection $inspection = null;

    public function __construct(private readonly DocxInspector $inspector) {}

    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        try {
            $this->inspection = $this->inspector->inspect($value->getRealPath());
        } catch (PdfProcessingException $exception) {
            $fail($exception->getMessage());
        } catch (\Throwable) {
            $fail('This file could not be inspected as a safe DOCX package.');
        }
    }

    public function inspection(): ?DocxInspection
    {
        return $this->inspection;
    }
}
