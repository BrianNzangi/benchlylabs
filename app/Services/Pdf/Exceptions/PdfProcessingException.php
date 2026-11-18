<?php

namespace App\Services\Pdf\Exceptions;

use RuntimeException;
use Throwable;

class PdfProcessingException extends RuntimeException
{
    public function __construct(
        string $message = 'We could not process this PDF.',
        private readonly ?int $exitCode = null,
        ?Throwable $previous = null,
    ) {
        parent::__construct($message, 0, $previous);
    }

    /** @return array{processor: string, failure_category: string, exit_code: int|null} */
    public function context(): array
    {
        return ['processor' => 'qpdf', 'failure_category' => static::class, 'exit_code' => $this->exitCode];
    }
}
