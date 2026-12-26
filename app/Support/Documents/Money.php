<?php

namespace App\Support\Documents;

use InvalidArgumentException;

/**
 * Integer-only money arithmetic.
 *
 * Every amount is stored in the currency's minor unit and every proportional
 * operation is performed with integers only. Rounding is half-up, away from
 * zero, and is applied once at each documented step.
 *
 * The caps below keep every intermediate product inside a signed 64-bit
 * integer, so no operation can silently overflow:
 *
 *   document total (2e9) x document total (2e9) = 4e18 < 9.22e18
 */
final class Money
{
    public const MAX_DOCUMENT_TOTAL_MINOR = 2_000_000_000;

    public const MAX_LINE_TOTAL_MINOR = 2_000_000_000;

    public const MAX_UNIT_PRICE_MINOR = 1_000_000_000;

    public const MAX_QUANTITY_MILLI = 1_000_000;

    /** Quantity scale: 1 unit = 1000 milli-units (three decimal places). */
    public const QUANTITY_SCALE = 1000;

    /** Rate scale: 10000 basis points = 100%. */
    public const RATE_SCALE = 10_000;

    /**
     * Integer division rounded half-up, away from zero.
     */
    public static function roundDivide(int $numerator, int $denominator): int
    {
        if ($denominator === 0) {
            throw new InvalidArgumentException('Cannot divide money by zero.');
        }

        $quotient = intdiv($numerator, $denominator);
        $remainder = $numerator % $denominator;

        if ($remainder === 0) {
            return $quotient;
        }

        if (abs($remainder) * 2 >= abs($denominator)) {
            $sameSign = ($numerator < 0) === ($denominator < 0);

            return $quotient + ($sameSign ? 1 : -1);
        }

        return $quotient;
    }

    /**
     * Compute amount x factor / divisor without ever overflowing.
     */
    public static function multiplyDivide(int $amount, int $factor, int $divisor): int
    {
        if ($amount === 0 || $factor === 0) {
            return 0;
        }

        if (abs($amount) > intdiv(PHP_INT_MAX, abs($factor))) {
            throw new InvalidArgumentException('The document totals are too large to calculate.');
        }

        return self::roundDivide($amount * $factor, $divisor);
    }

    /**
     * Amount x quantity expressed in milli-units.
     */
    public static function forQuantity(int $unitPriceMinor, int $quantityMilli): int
    {
        return self::multiplyDivide($unitPriceMinor, $quantityMilli, self::QUANTITY_SCALE);
    }

    /**
     * Amount x rate expressed in basis points.
     */
    public static function forRate(int $amountMinor, int $rateBps): int
    {
        return self::multiplyDivide($amountMinor, $rateBps, self::RATE_SCALE);
    }

    /**
     * Remove tax from a tax-inclusive amount, returning the amount excluding tax.
     */
    public static function excludeTax(int $grossMinor, int $rateBps): int
    {
        if ($rateBps === 0) {
            return $grossMinor;
        }

        return self::multiplyDivide($grossMinor, self::RATE_SCALE, self::RATE_SCALE + $rateBps);
    }

    /**
     * Allocate a total across weighted lines using the largest-remainder
     * method. The allocations always sum exactly to the requested total.
     *
     * @param  list<int>  $weights
     * @return list<int>
     */
    public static function allocate(int $total, array $weights, int $weightTotal): array
    {
        $count = count($weights);

        if ($total === 0 || $count === 0) {
            return array_fill(0, $count, 0);
        }

        if ($weightTotal !== array_sum($weights) || $weightTotal <= 0) {
            throw new InvalidArgumentException('The document totals could not be allocated.');
        }

        if ($total > $weightTotal) {
            throw new InvalidArgumentException('The document totals could not be allocated.');
        }

        if (abs($total) > intdiv(PHP_INT_MAX, max(abs($weightTotal), 1))) {
            throw new InvalidArgumentException('The document totals are too large to allocate.');
        }

        $allocations = [];
        $remainders = [];
        $allocated = 0;

        foreach ($weights as $index => $weight) {
            $product = $total * $weight;
            $allocations[$index] = intdiv($product, $weightTotal);
            $remainders[$index] = $product % $weightTotal;
            $allocated += $allocations[$index];
        }

        $remaining = $total - $allocated;
        if ($remaining < 0 || $remaining >= $count) {
            throw new InvalidArgumentException('The document totals could not be allocated.');
        }

        while ($remaining > 0) {
            $best = null;
            foreach ($remainders as $index => $remainder) {
                if ($remainder < 0) {
                    continue;
                }

                if ($best === null || $remainder > $remainders[$best]) {
                    $best = $index;
                }
            }

            if ($best === null) {
                throw new InvalidArgumentException('The document totals could not be allocated.');
            }

            $allocations[$best]++;
            $remainders[$best] = -1;
            $remaining--;
        }

        ksort($allocations);

        return array_values($allocations);
    }
}
