<?php

namespace App\Support\Documents;

enum Currency: string
{
    case Usd = 'USD';
    case Eur = 'EUR';
    case Gbp = 'GBP';
    case Ngn = 'NGN';
    case Kes = 'KES';
    case Ghs = 'GHS';
    case Zar = 'ZAR';
    case Inr = 'INR';
    case Cad = 'CAD';
    case Aud = 'AUD';
    case Jpy = 'JPY';
    case Cny = 'CNY';
    case Brl = 'BRL';
    case Mxn = 'MXN';
    case Aed = 'AED';
    case Sar = 'SAR';
    case Egp = 'EGP';
    case Tzs = 'TZS';
    case Ugx = 'UGX';
    case Xof = 'XOF';
    case Xaf = 'XAF';
    case Kwd = 'KWD';
    case Bhd = 'BHD';

    public function label(): string
    {
        return match ($this) {
            self::Usd => 'US Dollar',
            self::Eur => 'Euro',
            self::Gbp => 'British Pound',
            self::Ngn => 'Nigerian Naira',
            self::Kes => 'Kenyan Shilling',
            self::Ghs => 'Ghanaian Cedi',
            self::Zar => 'South African Rand',
            self::Inr => 'Indian Rupee',
            self::Cad => 'Canadian Dollar',
            self::Aud => 'Australian Dollar',
            self::Jpy => 'Japanese Yen',
            self::Cny => 'Chinese Yuan',
            self::Brl => 'Brazilian Real',
            self::Mxn => 'Mexican Peso',
            self::Aed => 'UAE Dirham',
            self::Sar => 'Saudi Riyal',
            self::Egp => 'Egyptian Pound',
            self::Tzs => 'Tanzanian Shilling',
            self::Ugx => 'Ugandan Shilling',
            self::Xof => 'West African CFA Franc',
            self::Xaf => 'Central African CFA Franc',
            self::Kwd => 'Kuwaiti Dinar',
            self::Bhd => 'Bahraini Dinar',
        };
    }

    /**
     * Currency exponent (number of decimal digits) used to scale minor units.
     */
    public function exponent(): int
    {
        return match ($this) {
            self::Jpy, self::Xof, self::Xaf => 0,
            self::Kwd, self::Bhd => 3,
            default => 2,
        };
    }

    /**
     * Prefix used when displaying amounts.
     *
     * Every prefix is left-to-right text supported by the bundled DejaVu Sans
     * font. Currencies without a safe glyph fall back to their ISO code.
     */
    public function prefix(): string
    {
        return match ($this) {
            self::Usd => '$',
            self::Eur => '€',
            self::Gbp => '£',
            self::Ngn => '₦',
            self::Kes => 'KSh ',
            self::Ghs => '₵',
            self::Zar => 'R',
            self::Inr => '₹',
            self::Cad => 'CA$',
            self::Aud => 'A$',
            self::Jpy => '¥',
            self::Cny => 'CN¥',
            self::Brl => 'R$',
            self::Mxn => 'MX$',
            self::Aed => 'AED ',
            self::Sar => 'SAR ',
            self::Egp => 'E£',
            self::Tzs => 'TSh ',
            self::Ugx => 'USh ',
            self::Xof => 'CFA ',
            self::Xaf => 'FCFA ',
            self::Kwd => 'KWD ',
            self::Bhd => 'BHD ',
        };
    }

    /** @return list<array{code: string, label: string, exponent: int, prefix: string}> */
    public static function catalog(): array
    {
        return array_map(
            fn (self $currency): array => [
                'code' => $currency->value,
                'label' => $currency->label(),
                'exponent' => $currency->exponent(),
                'prefix' => $currency->prefix(),
            ],
            self::cases(),
        );
    }
}
