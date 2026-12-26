<?php

namespace App\Support\Documents;

use JsonSerializable;

final readonly class DocumentTotals implements JsonSerializable
{
    /**
     * @param  list<DocumentTotalsLine>  $lines
     * @param  list<array{rateBps: int, baseMinor: int, taxMinor: int}>  $taxBreakdown
     */
    public function __construct(
        public Currency $currency,
        public array $lines,
        public int $grossSubtotalMinor,
        public int $subtotalMinor,
        public int $lineDiscountTotalMinor,
        public int $documentDiscountMinor,
        public int $discountTotalMinor,
        public int $taxTotalMinor,
        public int $chargesTotalMinor,
        public int $grandTotalMinor,
        public int $amountPaidMinor,
        public int $balanceDueMinor,
        public int $changeMinor,
        public bool $pricesIncludeTax,
        public array $taxBreakdown,
    ) {}

    /** @return array<string, mixed> */
    public function toArray(): array
    {
        return [
            'currency' => $this->currency->value,
            'lines' => array_map(fn (DocumentTotalsLine $line): array => $line->toArray(), $this->lines),
            'grossSubtotalMinor' => $this->grossSubtotalMinor,
            'subtotalMinor' => $this->subtotalMinor,
            'lineDiscountTotalMinor' => $this->lineDiscountTotalMinor,
            'documentDiscountMinor' => $this->documentDiscountMinor,
            'discountTotalMinor' => $this->discountTotalMinor,
            'taxTotalMinor' => $this->taxTotalMinor,
            'chargesTotalMinor' => $this->chargesTotalMinor,
            'grandTotalMinor' => $this->grandTotalMinor,
            'amountPaidMinor' => $this->amountPaidMinor,
            'balanceDueMinor' => $this->balanceDueMinor,
            'changeMinor' => $this->changeMinor,
            'pricesIncludeTax' => $this->pricesIncludeTax,
            'taxBreakdown' => $this->taxBreakdown,
        ];
    }

    /** @return array<string, mixed> */
    public function jsonSerialize(): array
    {
        return [
            ...$this->toArray(),
            'display' => [
                'grossSubtotal' => DocumentFormatter::money($this->grossSubtotalMinor, $this->currency),
                'subtotal' => DocumentFormatter::money($this->subtotalMinor, $this->currency),
                'discount' => DocumentFormatter::money($this->discountTotalMinor, $this->currency),
                'tax' => DocumentFormatter::money($this->taxTotalMinor, $this->currency),
                'charges' => DocumentFormatter::money($this->chargesTotalMinor, $this->currency),
                'grandTotal' => DocumentFormatter::money($this->grandTotalMinor, $this->currency),
                'amountPaid' => DocumentFormatter::money($this->amountPaidMinor, $this->currency),
                'balanceDue' => DocumentFormatter::money($this->balanceDueMinor, $this->currency),
                'change' => DocumentFormatter::money($this->changeMinor, $this->currency),
            ],
        ];
    }
}
