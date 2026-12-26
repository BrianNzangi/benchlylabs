<?php

namespace App\Support\Documents;

final readonly class DocumentParty
{
    /**
     * @param  list<string>  $addressLines
     */
    public function __construct(
        public ?string $name,
        public ?string $company,
        public array $addressLines,
        public ?string $email,
        public ?string $phone,
        public ?string $website,
        public ?string $taxId,
    ) {}

    public static function fromArray(mixed $value, bool $requireName, string $partyLabel): self
    {
        $data = DocumentSchema::object($value, 'The '.$partyLabel.' details are invalid.');
        DocumentSchema::assertKeys($data, ['name', 'company', 'addressLines', 'email', 'phone', 'website', 'taxId'], 'The '.$partyLabel.' details are invalid.');

        $max = config('documents.generation.max_name_length');
        $name = $requireName
            ? DocumentSchema::requiredString($data, 'name', $max, $partyLabel.' name')
            : DocumentSchema::optionalString($data, 'name', $max, $partyLabel.' name');

        return new self(
            $name,
            DocumentSchema::optionalString($data, 'company', $max, $partyLabel.' company'),
            DocumentSchema::addressLines($data),
            DocumentSchema::optionalEmail($data, 'email'),
            DocumentSchema::optionalString($data, 'phone', 40, $partyLabel.' phone number'),
            DocumentSchema::optionalString($data, 'website', 120, $partyLabel.' website'),
            DocumentSchema::optionalString($data, 'taxId', 60, $partyLabel.' tax identifier'),
        );
    }

    public function displayName(): ?string
    {
        return $this->company ?? $this->name;
    }

    /**
     * @return array{name: string|null, company: string|null, addressLines: list<string>, email: string|null, phone: string|null, taxId: string|null}
     */
    public function toArray(): array
    {
        return [
            'name' => $this->name,
            'company' => $this->company,
            'addressLines' => $this->addressLines,
            'email' => $this->email,
            'phone' => $this->phone,
            'website' => $this->website,
            'taxId' => $this->taxId,
        ];
    }
}
