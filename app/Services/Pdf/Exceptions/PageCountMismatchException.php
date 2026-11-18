<?php

namespace App\Services\Pdf\Exceptions;

class PageCountMismatchException extends PdfProcessingException
{
    public function __construct()
    {
        parent::__construct("We couldn't verify the merged PDF. Please try again.");
    }
}
