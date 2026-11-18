<?php

namespace App\Services\Pdf\Exceptions;

class InvalidPdfException extends PdfProcessingException
{
    /**
     * Create a new class instance.
     */
    public function __construct()
    {
        parent::__construct('This file does not appear to be a valid PDF.');
    }
}
