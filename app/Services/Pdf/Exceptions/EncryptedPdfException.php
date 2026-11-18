<?php

namespace App\Services\Pdf\Exceptions;

class EncryptedPdfException extends PdfProcessingException
{
    /**
     * Create a new class instance.
     */
    public function __construct(string $message = 'This PDF is password protected.')
    {
        parent::__construct($message);
    }
}
