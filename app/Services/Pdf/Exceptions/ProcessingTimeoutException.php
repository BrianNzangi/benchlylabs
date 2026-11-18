<?php

namespace App\Services\Pdf\Exceptions;

class ProcessingTimeoutException extends PdfProcessingException
{
    /**
     * Create a new class instance.
     */
    public function __construct()
    {
        parent::__construct('Processing took too long. Try a smaller file.');
    }
}
