<?php

use App\Support\Documents\Money;

it('rounds half up away from zero', function () {
    expect(Money::roundDivide(5, 2))->toBe(3)
        ->and(Money::roundDivide(-5, 2))->toBe(-3)
        ->and(Money::roundDivide(4, 2))->toBe(2)
        ->and(Money::roundDivide(-4, 2))->toBe(-2)
        ->and(Money::roundDivide(1, 3))->toBe(0)
        ->and(Money::roundDivide(2, 3))->toBe(1)
        ->and(Money::roundDivide(7, 3))->toBe(2)
        ->and(Money::roundDivide(-7, 3))->toBe(-2);
});

it('rejects division by zero', function () {
    Money::roundDivide(10, 0);
})->throws(InvalidArgumentException::class);

it('computes line amounts from milli-unit quantities', function () {
    expect(Money::forQuantity(100000, 1000))->toBe(100000)
        ->and(Money::forQuantity(333, 1500))->toBe(500)
        ->and(Money::forQuantity(800, 1250))->toBe(1000)
        ->and(Money::forQuantity(100000, 1))->toBe(100)
        ->and(Money::forQuantity(1, 1))->toBe(0)
        ->and(Money::forQuantity(0, 1000))->toBe(0);
});

it('computes percentages from basis points', function () {
    expect(Money::forRate(27000, 750))->toBe(2025)
        ->and(Money::forRate(5, 5000))->toBe(3)
        ->and(Money::forRate(1000, 0))->toBe(0)
        ->and(Money::forRate(1000, 10000))->toBe(1000)
        ->and(Money::forRate(1000, 1))->toBe(0);
});

it('removes included tax without floating point arithmetic', function () {
    expect(Money::excludeTax(10000, 1000))->toBe(9091)
        ->and(Money::excludeTax(10000, 0))->toBe(10000)
        ->and(Money::excludeTax(10750, 750))->toBe(10000)
        ->and(Money::excludeTax(100, 1))->toBe(100);
});

it('refuses intermediate products that could overflow', function () {
    Money::multiplyDivide(PHP_INT_MAX, 2, 1);
})->throws(InvalidArgumentException::class);

it('allocates a document discount exactly across weighted lines', function () {
    $allocation = Money::allocate(300, [1000, 1000, 1001], 3001);

    expect($allocation)->toBe([100, 100, 100])
        ->and(array_sum($allocation))->toBe(300);

    $uneven = Money::allocate(100, [100, 100, 101], 301);

    expect(array_sum($uneven))->toBe(100)
        ->and($uneven)->toBe([33, 33, 34]);
});

it('breaks allocation ties by the lowest line index', function () {
    expect(Money::allocate(2, [1, 1, 1], 3))->toBe([1, 1, 0])
        ->and(Money::allocate(1, [5, 5, 5], 15))->toBe([1, 0, 0]);
});

it('handles empty and zero allocations', function () {
    expect(Money::allocate(0, [10, 20], 30))->toBe([0, 0])
        ->and(Money::allocate(0, [], 0))->toBe([]);
});

it('rejects allocations that cannot be reconciled', function () {
    Money::allocate(31, [10, 20], 30);
})->throws(InvalidArgumentException::class);

it('rejects allocation weights that do not add up', function () {
    Money::allocate(10, [10, 20], 31);
})->throws(InvalidArgumentException::class);

it('keeps currency caps inside signed 64-bit arithmetic', function () {
    $product = Money::MAX_DOCUMENT_TOTAL_MINOR * Money::MAX_DOCUMENT_TOTAL_MINOR;

    expect($product)->toBeLessThan(PHP_INT_MAX)
        ->and(Money::MAX_LINE_TOTAL_MINOR * Money::RATE_SCALE)->toBeLessThan(PHP_INT_MAX);
});
