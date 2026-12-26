<?php

namespace App\Support\Documents;

use App\Support\Documents\Exceptions\InvalidBusinessDocumentException;

final readonly class DocumentMeta
{
    /**
     * @param  array<string, string>  $fields  Type-specific metadata in canonical order.
     */
    private function __construct(
        public DocumentType $type,
        public string $number,
        public string $issueDate,
        public array $fields,
    ) {}

    public static function fromArray(mixed $value, DocumentType $type): self
    {
        $data = DocumentSchema::object($value, 'The document details are invalid.');
        DocumentSchema::assertKeys($data, $type->allowedMetaKeys(), 'The document details contain unsupported fields.');

        $number = DocumentSchema::requiredString(
            $data,
            'number',
            config('documents.generation.max_number_length'),
            $type->numberLabel(),
        );

        $issueDate = DocumentSchema::requiredDate($data, 'issueDate', 'issue date');

        $fields = [];
        foreach ($type->allowedMetaKeys() as $key) {
            if ($key === 'number' || $key === 'issueDate') {
                continue;
            }

            $fields[$key] = self::field($data, $type, $key);
        }

        if (isset($fields['dueDate']) && $fields['dueDate'] < $issueDate) {
            throw new InvalidBusinessDocumentException('The due date cannot be before the issue date.');
        }

        if (isset($fields['validUntil']) && $fields['validUntil'] < $issueDate) {
            throw new InvalidBusinessDocumentException('The expiry date cannot be before the issue date.');
        }

        return new self($type, $number, $issueDate, $fields);
    }

    public function get(string $key): ?string
    {
        return $this->fields[$key] ?? null;
    }

    /** @param array<string, mixed> $data */
    private static function field(array $data, DocumentType $type, string $key): ?string
    {
        return match ($key) {
            'dueDate', 'validUntil', 'paymentDate' => DocumentSchema::optionalDate($data, $key, $type->dateLabel($key)),
            'reference' => DocumentSchema::optionalString($data, $key, 120, 'reference'),
            'purchaseOrder' => DocumentSchema::optionalString($data, $key, 120, 'purchase order reference'),
            'projectName' => DocumentSchema::optionalString($data, $key, 120, 'project name'),
            default => throw new InvalidBusinessDocumentException('The document details contain unsupported fields.'),
        };
    }

    /** @return array<string, string|null> */
    public function toArray(): array
    {
        $values = [];
        foreach ($this->type->allowedMetaKeys() as $key) {
            $values[$key] = match ($key) {
                'number' => $this->number,
                'issueDate' => $this->issueDate,
                default => $this->fields[$key] ?? null,
            };
        }

        return $values;
    }
}
