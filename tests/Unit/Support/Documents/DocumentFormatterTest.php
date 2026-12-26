<?php

use App\Support\Documents\Currency;
use App\Support\Documents\DocumentFormatter;

it('formats amounts in minor units for each currency exponent', function () {
    expect(DocumentFormatter::money(123456, Currency::Usd))->toBe('$1,234.56')
        ->and(DocumentFormatter::money(5, Currency::Usd))->toBe('$0.05')
        ->and(DocumentFormatter::money(0, Currency::Usd))->toBe('$0.00')
        ->and(DocumentFormatter::money(-123456, Currency::Usd))->toBe('-$1,234.56')
        ->and(DocumentFormatter::money(1234, Currency::Jpy))->toBe('¥1,234')
        ->and(DocumentFormatter::money(1234, Currency::Kwd))->toBe('KWD 1.234')
        ->and(DocumentFormatter::money(123456789, Currency::Ngn))->toBe('₦1,234,567.89')
        ->and(DocumentFormatter::money(1234, Currency::Xof))->toBe('CFA 1,234');
});

it('formats ISO dates without depending on the process locale', function () {
    expect(DocumentFormatter::date('2026-12-10'))->toBe('10 Dec 2026')
        ->and(DocumentFormatter::date('2026-01-01'))->toBe('01 Jan 2026')
        ->and(DocumentFormatter::date('2027-07-04'))->toBe('04 Jul 2027')
        ->and(DocumentFormatter::date('not-a-date'))->toBe('not-a-date');
});

it('formats quantities by trimming trailing zeros', function () {
    expect(DocumentFormatter::quantity(1000))->toBe('1')
        ->and(DocumentFormatter::quantity(2500))->toBe('2.5')
        ->and(DocumentFormatter::quantity(1250))->toBe('1.25')
        ->and(DocumentFormatter::quantity(1))->toBe('0.001')
        ->and(DocumentFormatter::quantity(1234567))->toBe('1,234.567')
        ->and(DocumentFormatter::quantity(-1500))->toBe('-1.5');
});

it('formats basis point rates as percentages', function () {
    expect(DocumentFormatter::rate(750))->toBe('7.5%')
        ->and(DocumentFormatter::rate(1000))->toBe('10%')
        ->and(DocumentFormatter::rate(25))->toBe('0.25%')
        ->and(DocumentFormatter::rate(0))->toBe('0%')
        ->and(DocumentFormatter::rate(10000))->toBe('100%');
});
