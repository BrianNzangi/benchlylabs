<?php

namespace App\Support\Documents;

final readonly class DocumentTotalsLine
{
    public function __construct(
        public int $index,
        public string $description,
        public ?string $unit,
        public int $quantityMilli,
        public int $unitPriceMinor,
        public int $grossMinor,
        public int $discountMinor,
        public int $netMinor,
        public int $taxRateBps,
        public int $taxMinor,
        public int $totalMinor,
    ) {}

    /** @return array<string, mixed> */
    public function toArray(): array
    {
        return [
            'index' => $this->index,
            'description' => $this->description,
            'unit' => $this->unit,
            'quantityMilli' => $this->quantityMilli,
            'unitPriceMinor' => $this->unitPriceMinor,
            'grossMinor' => $this->grossMinor,
            'discountMinor' => $this->discountMinor,
            'netMinor' => $this->netMinor,
            'taxRateBps' => $this->taxRateBps,
            'taxMinor' => $this->taxMinor,
            'totalMinor' => $this->totalMinor,
        ];
    }
}
