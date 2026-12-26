<?php

namespace App\Support\Documents;

use App\Support\Documents\Exceptions\InvalidBusinessDocumentException;
use DateTimeImmutable;

/**
 * Shared strict parsing helpers for every business document value object.
 *
 * Unknown keys are rejected at every level so an alternative payload (totals,
 * file paths, raw PDF operators) can never be smuggled into a document.
 */
final class DocumentSchema
{
    /** @param array<string, mixed> $value */
    public static function object(mixed $value, string $message): array
    {
        if (! is_array($value) || ($value !== [] && array_is_list($value))) {
            throw new InvalidBusinessDocumentException($message);
        }

        return $value;
    }

    /**
     * @param  array<string, mixed>  $value
     * @param  list<string>  $allowed
     */
    public static function assertKeys(array $value, array $allowed, string $message = 'The document contains unsupported fields.'): void
    {
        if (array_diff(array_keys($value), $allowed) !== []) {
            throw new InvalidBusinessDocumentException($message);
        }
    }

    /** @param array<string, mixed> $value */
    public static function requiredString(array $value, string $key, int $maxLength, string $label): string
    {
        $raw = $value[$key] ?? null;
        if (! is_string($raw)) {
            throw new InvalidBusinessDocumentException('Enter the '.$label.'.');
        }

        $text = trim(str_replace(["\r\n", "\r"], "\n", $raw));
        if ($text === '') {
            throw new InvalidBusinessDocumentException('Enter the '.$label.'.');
        }

        if (mb_strlen($text) > $maxLength) {
            throw new InvalidBusinessDocumentException('The '.$label.' must be '.$maxLength.' characters or fewer.');
        }

        return $text;
    }

    /** @param array<string, mixed> $value */
    public static function optionalString(array $value, string $key, int $maxLength, string $label): ?string
    {
        if (! array_key_exists($key, $value) || $value[$key] === null) {
            return null;
        }

        $raw = $value[$key];
        if (! is_string($raw)) {
            throw new InvalidBusinessDocumentException('The '.$label.' is invalid.');
        }

        $text = trim(str_replace(["\r\n", "\r"], "\n", $raw));
        if ($text === '') {
            return null;
        }

        if (mb_strlen($text) > $maxLength) {
            throw new InvalidBusinessDocumentException('The '.$label.' must be '.$maxLength.' characters or fewer.');
        }

        return $text;
    }

    /** @param array<string, mixed> $value */
    public static function optionalEmail(array $value, string $key): ?string
    {
        $email = self::optionalString($value, $key, 160, 'email address');

        if ($email !== null && filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
            throw new InvalidBusinessDocumentException('Enter a valid email address.');
        }

        return $email;
    }

    /**
     * @param  array<string, mixed>  $value
     * @return list<string>
     */
    public static function addressLines(array $value): array
    {
        $raw = $value['addressLines'] ?? null;
        if ($raw === null) {
            return [];
        }

        if (! is_array($raw) || ! array_is_list($raw)) {
            throw new InvalidBusinessDocumentException('The address is invalid.');
        }

        if (count($raw) > config('documents.generation.max_address_lines')) {
            throw new InvalidBusinessDocumentException('The address has too many lines.');
        }

        $lines = [];
        foreach ($raw as $line) {
            if (! is_string($line)) {
                throw new InvalidBusinessDocumentException('The address is invalid.');
            }

            $line = trim(str_replace(["\r\n", "\r", "\n"], ' ', $line));
            if ($line === '') {
                continue;
            }

            if (mb_strlen($line) > config('documents.generation.max_party_line_length')) {
                throw new InvalidBusinessDocumentException('An address line is too long.');
            }

            $lines[] = $line;
        }

        return $lines;
    }

    /** @param array<string, mixed> $value */
    public static function integer(array $value, string $key, int $min, int $max, string $label): int
    {
        $raw = $value[$key] ?? null;
        if (! is_int($raw)) {
            throw new InvalidBusinessDocumentException('The '.$label.' is invalid.');
        }

        if ($raw < $min || $raw > $max) {
            throw new InvalidBusinessDocumentException('The '.$label.' is outside the allowed range.');
        }

        return $raw;
    }

    /** @param array<string, mixed> $value */
    public static function optionalInteger(array $value, string $key, int $min, int $max, string $label): ?int
    {
        if (! array_key_exists($key, $value) || $value[$key] === null) {
            return null;
        }

        return self::integer($value, $key, $min, $max, $label);
    }

    /** @param array<string, mixed> $value */
    public static function boolean(array $value, string $key, bool $default): bool
    {
        if (! array_key_exists($key, $value) || $value[$key] === null) {
            return $default;
        }

        if (! is_bool($value[$key])) {
            throw new InvalidBusinessDocumentException('The document contains an invalid setting.');
        }

        return $value[$key];
    }

    /** @param array<string, mixed> $value */
    public static function requiredDate(array $value, string $key, string $label): string
    {
        $date = self::optionalString($value, $key, 10, $label);
        if ($date === null) {
            throw new InvalidBusinessDocumentException('Enter the '.$label.'.');
        }

        return self::validDate($date, $label);
    }

    /** @param array<string, mixed> $value */
    public static function optionalDate(array $value, string $key, string $label): ?string
    {
        $date = self::optionalString($value, $key, 10, $label);

        return $date === null ? null : self::validDate($date, $label);
    }

    public static function validDate(string $value, string $label): string
    {
        $date = DateTimeImmutable::createFromFormat('!Y-m-d', $value);
        if ($date === false || $date->format('Y-m-d') !== $value) {
            throw new InvalidBusinessDocumentException('Enter a valid '.$label.' (YYYY-MM-DD).');
        }

        return $value;
    }

    /** @param array<string, mixed> $value */
    public static function amount(mixed $value, string $label, int $max = Money::MAX_LINE_TOTAL_MINOR): int
    {
        if (! is_int($value)) {
            throw new InvalidBusinessDocumentException('The '.$label.' is invalid.');
        }

        if ($value < 0) {
            throw new InvalidBusinessDocumentException('The '.$label.' cannot be negative.');
        }

        if ($value > $max) {
            throw new InvalidBusinessDocumentException('The '.$label.' is too large.');
        }

        return $value;
    }
}
