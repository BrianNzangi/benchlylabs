<?php

namespace App\Support\Documents;

use DateTimeImmutable;

/**
 * Deterministic display formatting shared with the browser and the PDF
 * renderer. It intentionally avoids locale-dependent formatting so a preview
 * and an exported document always show the same characters.
 */
final class DocumentFormatter
{
    /** @var list<string> */
    private const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    public static function money(int $amountMinor, Currency $currency): string
    {
        $exponent = $currency->exponent();
        $factor = 10 ** $exponent;
        $negative = $amountMinor < 0;
        $absolute = abs($amountMinor);
        $units = intdiv($absolute, $factor);
        $fraction = $absolute % $factor;

        $grouped = number_format($units, 0, '.', ',');
        if ($exponent > 0) {
            $grouped .= '.'.str_pad((string) $fraction, $exponent, '0', STR_PAD_LEFT);
        }

        return ($negative ? '-' : '').$currency->prefix().$grouped;
    }

    /**
     * Format an ISO date (YYYY-MM-DD) as "10 Dec 2026".
     */
    public static function date(string $isoDate): string
    {
        $date = DateTimeImmutable::createFromFormat('!Y-m-d', $isoDate);
        if ($date === false) {
            return $isoDate;
        }

        return $date->format('d').' '.self::MONTHS[(int) $date->format('n') - 1].' '.$date->format('Y');
    }

    /**
     * Format a quantity expressed in milli-units, trimming trailing zeros.
     */
    public static function quantity(int $quantityMilli): string
    {
        $sign = $quantityMilli < 0 ? '-' : '';
        $absolute = abs($quantityMilli);
        $units = intdiv($absolute, Money::QUANTITY_SCALE);
        $fraction = $absolute % Money::QUANTITY_SCALE;

        if ($fraction === 0) {
            return $sign.number_format($units, 0, '.', ',');
        }

        $decimals = rtrim(str_pad((string) $fraction, 3, '0', STR_PAD_LEFT), '0');

        return $sign.number_format($units, 0, '.', ',').'.'.$decimals;
    }

    /**
     * Format a basis-point rate as a percentage, trimming trailing zeros.
     */
    public static function rate(int $rateBps): string
    {
        $whole = intdiv($rateBps, 100);
        $fraction = $rateBps % 100;

        if ($fraction === 0) {
            return $whole.'%';
        }

        return $whole.'.'.rtrim(str_pad((string) $fraction, 2, '0', STR_PAD_LEFT), '0').'%';
    }
}
