<?php

namespace App\Support\Documents;

use App\Support\Documents\Exceptions\InvalidBusinessDocumentException;

/**
 * Authoritative, deterministic document totals.
 *
 * Order of operations (documented and covered by tests):
 *
 *  1. line gross        = unit price x quantity (milli-units), rounded once
 *  2. line discount     = percentage of gross, or fixed amount capped at gross
 *  3. line net          = gross - line discount
 *  4. subtotal          = sum of line net
 *  5. document discount = percentage of subtotal, or fixed amount capped at subtotal
 *  6. allocation        = document discount spread across lines (largest remainder)
 *  7. tax               = per line, on the discounted amount (never double counted)
 *  8. charges           = flat, untaxed, added after tax
 *  9. grand total       = subtotal(ex tax) + tax + charges
 * 10. paid / balance    = amount paid, balance due, change returned
 */
final readonly class DocumentCalculator
{
    public function calculate(BusinessDocument $document): DocumentTotals
    {
        $prepared = [];
        $grossSubtotal = 0;
        $preTaxNet = 0;
        $lineDiscountTotal = 0;

        foreach ($document->items as $index => $item) {
            $gross = Money::forQuantity($item->unitPriceMinor, $item->quantityMilli);
            if ($gross > Money::MAX_LINE_TOTAL_MINOR) {
                throw new InvalidBusinessDocumentException('A line total is too large.');
            }

            $lineDiscount = $this->lineDiscount($item, $gross);
            $net = $gross - $lineDiscount;

            $prepared[] = [
                'line' => $item,
                'index' => $index,
                'gross' => $gross,
                'discount' => $lineDiscount,
                'net' => $net,
            ];

            $grossSubtotal += $gross;
            $preTaxNet += $net;
            $lineDiscountTotal += $lineDiscount;

            if ($preTaxNet > Money::MAX_DOCUMENT_TOTAL_MINOR) {
                throw new InvalidBusinessDocumentException('The document total is too large.');
            }
        }

        $documentDiscount = $this->documentDiscount($document, $preTaxNet);
        $allocations = Money::allocate(
            $documentDiscount,
            array_map(fn (array $row): int => $row['net'], $prepared),
            $preTaxNet,
        );

        $documentTax = $document->documentTax;
        $taxMode = $documentTax === null ? 'line' : ($documentTax->isPercent() ? 'percent' : 'fixed');
        $taxPercentBps = $taxMode === 'percent' ? $documentTax->value : 0;

        $taxBreakdown = [];
        $taxTotal = 0;
        $subtotal = 0;
        $lines = [];

        foreach ($prepared as $position => $row) {
            $item = $row['line'];
            $discountedGross = $row['net'] - $allocations[$position];
            $rate = $taxMode === 'line' ? $item->taxRateBps : ($taxMode === 'percent' ? $taxPercentBps : 0);

            if ($taxMode === 'fixed') {
                $net = $discountedGross;
                $tax = 0;
            } elseif ($document->pricesIncludeTax) {
                $net = Money::excludeTax($discountedGross, $rate);
                $tax = $discountedGross - $net;
            } else {
                $net = $discountedGross;
                $tax = Money::forRate($net, $rate);
            }

            if ($rate > 0) {
                $taxBreakdown[$rate] ??= ['rateBps' => $rate, 'baseMinor' => 0, 'taxMinor' => 0];
                $taxBreakdown[$rate]['baseMinor'] += $net;
                $taxBreakdown[$rate]['taxMinor'] += $tax;
            }

            $subtotal += $net;
            $taxTotal += $tax;

            $lines[] = new DocumentTotalsLine(
                index: $row['index'],
                description: $item->description,
                unit: $item->unit,
                quantityMilli: $item->quantityMilli,
                unitPriceMinor: $item->unitPriceMinor,
                grossMinor: $row['gross'],
                discountMinor: $row['discount'] + $allocations[$position],
                netMinor: $net,
                taxRateBps: $rate,
                taxMinor: $tax,
                totalMinor: $net + $tax,
            );
        }

        if ($taxMode === 'fixed') {
            $fixedTax = min($documentTax->value, $subtotal);
            if ($fixedTax > 0) {
                $taxAllocations = Money::allocate(
                    $fixedTax,
                    array_map(fn (DocumentTotalsLine $line): int => $line->netMinor, $lines),
                    $subtotal,
                );
                $lines = array_map(function (DocumentTotalsLine $line, int $position) use ($taxAllocations): DocumentTotalsLine {
                    $tax = $taxAllocations[$position];

                    return new DocumentTotalsLine(
                        index: $line->index,
                        description: $line->description,
                        unit: $line->unit,
                        quantityMilli: $line->quantityMilli,
                        unitPriceMinor: $line->unitPriceMinor,
                        grossMinor: $line->grossMinor,
                        discountMinor: $line->discountMinor,
                        netMinor: $line->netMinor,
                        taxRateBps: $line->taxRateBps,
                        taxMinor: $tax,
                        totalMinor: $line->netMinor + $tax,
                    );
                }, $lines, array_keys($lines));
                $taxTotal = $fixedTax;
                $taxBreakdown[0] = ['rateBps' => 0, 'baseMinor' => $subtotal, 'taxMinor' => $fixedTax];
            }
        }

        ksort($taxBreakdown);

        $charges = 0;
        foreach ($document->charges as $charge) {
            $charges += $charge->amountMinor;
        }

        $grandTotal = $subtotal + $taxTotal + $charges;
        if ($grandTotal > Money::MAX_DOCUMENT_TOTAL_MINOR) {
            throw new InvalidBusinessDocumentException('The document total is too large.');
        }

        if ($grandTotal <= 0) {
            throw new InvalidBusinessDocumentException('The document total must be greater than zero.');
        }

        $amountPaid = $document->amountPaidMinor;
        if ($amountPaid > Money::MAX_DOCUMENT_TOTAL_MINOR) {
            throw new InvalidBusinessDocumentException('The amount paid is too large.');
        }

        $balance = $grandTotal - $amountPaid;
        $change = $document->type === DocumentType::Receipt ? max(0, -$balance) : 0;

        return new DocumentTotals(
            currency: $document->currency,
            lines: $lines,
            grossSubtotalMinor: $grossSubtotal,
            subtotalMinor: $subtotal,
            lineDiscountTotalMinor: $lineDiscountTotal,
            documentDiscountMinor: $documentDiscount,
            discountTotalMinor: $lineDiscountTotal + $documentDiscount,
            taxTotalMinor: $taxTotal,
            chargesTotalMinor: $charges,
            grandTotalMinor: $grandTotal,
            amountPaidMinor: $amountPaid,
            balanceDueMinor: max(0, $balance),
            changeMinor: $change,
            pricesIncludeTax: $document->pricesIncludeTax,
            taxBreakdown: array_values($taxBreakdown),
        );
    }

    private function lineDiscount(DocumentLine $line, int $gross): int
    {
        if ($line->discount === null) {
            return 0;
        }

        if ($line->discount->isPercent()) {
            return Money::forRate($gross, $line->discount->value);
        }

        return min($line->discount->value, $gross);
    }

    private function documentDiscount(BusinessDocument $document, int $preTaxNet): int
    {
        if ($document->documentDiscount === null) {
            return 0;
        }

        if ($document->documentDiscount->isPercent()) {
            return Money::forRate($preTaxNet, $document->documentDiscount->value);
        }

        return min($document->documentDiscount->value, $preTaxNet);
    }
}
