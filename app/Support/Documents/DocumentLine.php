<?php

namespace App\Support\Documents;

final readonly class DocumentLine
{
    public function __construct(
        public string $description,
        public int $quantityMilli,
        public ?string $unit,
        public int $unitPriceMinor,
        public ?DocumentDiscount $discount,
        public int $taxRateBps,
    ) {}

    public static function fromArray(mixed $value): self
    {
        $data = DocumentSchema::object($value, 'A line item is invalid.');
        DocumentSchema::assertKeys($data, ['description', 'quantityMilli', 'unit', 'unitPriceMinor', 'discount', 'taxRateBps'], 'A line item is invalid.');

        $discount = null;
        if (array_key_exists('discount', $data) && $data['discount'] !== null) {
            $discount = DocumentDiscount::fromArray($data['discount'], 'line discount', Money::MAX_LINE_TOTAL_MINOR);
        }

        return new self(
            DocumentSchema::requiredString($data, 'description', config('documents.generation.max_description_length'), 'line item description'),
            DocumentSchema::integer($data, 'quantityMilli', 1, Money::MAX_QUANTITY_MILLI, 'quantity'),
            DocumentSchema::optionalString($data, 'unit', config('documents.generation.max_unit_length'), 'unit'),
            DocumentSchema::integer($data, 'unitPriceMinor', 0, Money::MAX_UNIT_PRICE_MINOR, 'unit price'),
            $discount,
            DocumentSchema::integer($data, 'taxRateBps', 0, Money::RATE_SCALE, 'tax rate'),
        );
    }

    /**
     * @return array{description: string, quantityMilli: int, unit: string|null, unitPriceMinor: int, discount: array<string, mixed>|null, taxRateBps: int}
     */
    public function toArray(): array
    {
        return [
            'description' => $this->description,
            'quantityMilli' => $this->quantityMilli,
            'unit' => $this->unit,
            'unitPriceMinor' => $this->unitPriceMinor,
            'discount' => $this->discount?->toArray(),
            'taxRateBps' => $this->taxRateBps,
        ];
    }
}
