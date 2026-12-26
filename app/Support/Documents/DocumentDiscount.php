<?php

namespace App\Support\Documents;

use App\Support\Documents\Exceptions\InvalidBusinessDocumentException;

final readonly class DocumentDiscount
{
    private function __construct(
        public string $type,
        public int $value,
    ) {}

    public static function fromArray(mixed $value, string $label, int $maxAmountMinor): self
    {
        $data = DocumentSchema::object($value, 'The '.$label.' is invalid.');

        $type = $data['type'] ?? null;
        if ($type === 'percent') {
            DocumentSchema::assertKeys($data, ['type', 'valueBps'], 'The '.$label.' is invalid.');

            return new self('percent', DocumentSchema::integer($data, 'valueBps', 0, Money::RATE_SCALE, $label.' percentage'));
        }

        if ($type === 'fixed') {
            DocumentSchema::assertKeys($data, ['type', 'amountMinor'], 'The '.$label.' is invalid.');

            return new self('fixed', DocumentSchema::amount($data['amountMinor'] ?? null, $label.' amount', $maxAmountMinor));
        }

        throw new InvalidBusinessDocumentException('The '.$label.' is invalid.');
    }

    public function isPercent(): bool
    {
        return $this->type === 'percent';
    }

    /** @return array{type: string, valueBps?: int, amountMinor?: int} */
    public function toArray(): array
    {
        return $this->isPercent()
            ? ['type' => 'percent', 'valueBps' => $this->value]
            : ['type' => 'fixed', 'amountMinor' => $this->value];
    }
}
