<?php

namespace App\Services\Pdf\Exceptions;

use Throwable;

class PdfBinaryUnavailableException extends PdfProcessingException
{
    /**
     * Create a new class instance.
     */
    public function __construct(?Throwable $previous = null)
    {
        parent::__construct('PDF processing is temporarily unavailable.', previous: $previous);
    }
}
