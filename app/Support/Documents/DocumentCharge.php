<?php

namespace App\Support\Documents;

final readonly class DocumentCharge
{
    public function __construct(
        public string $label,
        public int $amountMinor,
    ) {}

    public static function fromArray(mixed $value): self
    {
        $data = DocumentSchema::object($value, 'An additional charge is invalid.');
        DocumentSchema::assertKeys($data, ['label', 'amountMinor'], 'An additional charge is invalid.');

        return new self(
            DocumentSchema::requiredString($data, 'label', 80, 'charge label'),
            DocumentSchema::amount($data['amountMinor'] ?? null, 'charge amount'),
        );
    }

    /** @return array{label: string, amountMinor: int} */
    public function toArray(): array
    {
        return ['label' => $this->label, 'amountMinor' => $this->amountMinor];
    }
}
