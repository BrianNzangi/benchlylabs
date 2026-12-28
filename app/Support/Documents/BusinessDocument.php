<?php

namespace App\Support\Documents;

use App\Support\Documents\Exceptions\InvalidBusinessDocumentException;
use Illuminate\Support\Str;

final readonly class BusinessDocument
{
    public const SCHEMA_VERSION = 1;

    private const BASE_KEYS = [
        'version', 'type', 'currency', 'template', 'paperSize', 'pricesIncludeTax', 'accentColor', 'fontFamily',
        'business', 'customer', 'meta', 'items', 'documentDiscount', 'documentTax', 'charges',
    ];

    private const EXTENSION_KEYS = [
        'notes', 'terms', 'scope', 'deliveryTerms', 'validityConditions',
        'thankYou', 'refundPolicy', 'payment', 'amountPaidMinor', 'acceptance',
    ];

    /**
     * @param  list<DocumentLine>  $items
     * @param  list<DocumentCharge>  $charges
     * @param  array<string, string|list<string>|null>  $payment
     * @param  array{statement: string, signatureLabel: string, showDate: bool}|null  $acceptance
     */
    private function __construct(
        public DocumentType $type,
        public Currency $currency,
        public string $template,
        public string $paperSize,
        public bool $pricesIncludeTax,
        public ?string $accentColor,
        public ?string $fontFamily,
        public DocumentParty $business,
        public DocumentParty $customer,
        public DocumentMeta $meta,
        public array $items,
        public ?DocumentDiscount $documentDiscount,
        public ?DocumentDiscount $documentTax,
        public array $charges,
        public int $amountPaidMinor,
        public array $payment,
        public ?string $notes,
        public ?string $terms,
        public ?string $scope,
        public ?string $deliveryTerms,
        public ?string $validityConditions,
        public ?string $thankYou,
        public ?string $refundPolicy,
        public ?array $acceptance,
    ) {}

    public static function fromArray(mixed $value): self
    {
        $data = DocumentSchema::object($value, 'The document payload is invalid.');

        $typeValue = $data['type'] ?? null;
        $type = is_string($typeValue) ? DocumentType::tryFrom($typeValue) : null;
        if ($type === null) {
            throw new InvalidBusinessDocumentException('Choose a supported document type.');
        }

        DocumentSchema::assertKeys(
            $data,
            [...self::BASE_KEYS, ...$type->allowedExtensionKeys()],
            'The document contains unsupported fields.',
        );

        if (($data['version'] ?? null) !== self::SCHEMA_VERSION) {
            throw new InvalidBusinessDocumentException('The document schema version is not supported.');
        }

        $currencyValue = $data['currency'] ?? null;
        $currency = is_string($currencyValue) ? Currency::tryFrom($currencyValue) : null;
        if ($currency === null) {
            throw new InvalidBusinessDocumentException('Choose a supported currency.');
        }

        $templates = new DocumentTemplateRegistry;
        $templateId = $data['template'] ?? $type->defaultTemplate();
        if (! is_string($templateId) || ! $templates->has($templateId)) {
            throw new InvalidBusinessDocumentException('Choose a supported template.');
        }

        $template = $templates->find($templateId);
        if (! $template instanceof DocumentTemplate || ! $template->supports($type)) {
            throw new InvalidBusinessDocumentException('The chosen template does not support this document type.');
        }

        $paperSize = $data['paperSize'] ?? 'a4';
        if (! is_string($paperSize) || ! isset(config('documents.generation.paper_sizes')[$paperSize]) || ! $template->supportsPaper($paperSize)) {
            throw new InvalidBusinessDocumentException('Choose a supported paper size.');
        }

        $items = self::items($data['items'] ?? null);

        $documentDiscount = null;
        if (array_key_exists('documentDiscount', $data) && $data['documentDiscount'] !== null) {
            $documentDiscount = DocumentDiscount::fromArray(
                $data['documentDiscount'],
                'discount',
                Money::MAX_DOCUMENT_TOTAL_MINOR,
            );
        }

        $documentTax = null;
        if (array_key_exists('documentTax', $data) && $data['documentTax'] !== null) {
            $documentTax = DocumentDiscount::fromArray(
                $data['documentTax'],
                'tax',
                Money::MAX_DOCUMENT_TOTAL_MINOR,
            );
        }

        $charges = self::charges($data['charges'] ?? null);

        $amountPaid = array_key_exists('amountPaidMinor', $data)
            ? DocumentSchema::amount($data['amountPaidMinor'], 'amount paid', Money::MAX_DOCUMENT_TOTAL_MINOR)
            : 0;

        return new self(
            $type,
            $currency,
            $templateId,
            $paperSize,
            DocumentSchema::boolean($data, 'pricesIncludeTax', false),
            self::accentColor($data),
            self::fontFamily($data),
            DocumentParty::fromArray($data['business'] ?? null, true, 'business'),
            DocumentParty::fromArray($data['customer'] ?? null, $type->requiresCustomerName(), 'customer'),
            DocumentMeta::fromArray($data['meta'] ?? null, $type),
            $items,
            $documentDiscount,
            $documentTax,
            $charges,
            $amountPaid,
            self::payment($data, $type),
            self::text($data, 'notes'),
            self::text($data, 'terms'),
            self::text($data, 'scope'),
            self::text($data, 'deliveryTerms'),
            self::text($data, 'validityConditions'),
            self::text($data, 'thankYou'),
            self::text($data, 'refundPolicy'),
            self::acceptance($data),
        );
    }

    private static function accentColor(array $data): ?string
    {
        if (! array_key_exists('accentColor', $data) || $data['accentColor'] === null) {
            return null;
        }

        $color = $data['accentColor'];

        if (! is_string($color) || ! preg_match('/\A#[0-9a-fA-F]{6}\z/', $color)) {
            throw new InvalidBusinessDocumentException('Choose a valid accent colour.');
        }

        return strtolower($color);
    }

    private static function fontFamily(array $data): ?string
    {
        if (! array_key_exists('fontFamily', $data) || $data['fontFamily'] === null) {
            return null;
        }

        $font = $data['fontFamily'];
        $fonts = (array) config('documents.generation.fonts', []);

        if (! is_string($font) || ! array_key_exists($font, $fonts)) {
            throw new InvalidBusinessDocumentException('Choose a supported font.');
        }

        return $font;
    }

    /**
     * @return list<DocumentLine>
     */
    private static function items(mixed $value): array
    {
        if (! is_array($value) || ! array_is_list($value) || $value === []) {
            throw new InvalidBusinessDocumentException('Add at least one line item.');
        }

        if (count($value) > config('documents.generation.max_line_items')) {
            throw new InvalidBusinessDocumentException('The document has too many line items.');
        }

        return array_values(array_map(fn (mixed $item): DocumentLine => DocumentLine::fromArray($item), $value));
    }

    /**
     * @return list<DocumentCharge>
     */
    private static function charges(mixed $value): array
    {
        if ($value === null) {
            return [];
        }

        if (! is_array($value) || ! array_is_list($value)) {
            throw new InvalidBusinessDocumentException('The additional charges are invalid.');
        }

        if (count($value) > config('documents.generation.max_charges')) {
            throw new InvalidBusinessDocumentException('There are too many additional charges.');
        }

        return array_values(array_map(fn (mixed $charge): DocumentCharge => DocumentCharge::fromArray($charge), $value));
    }

    /**
     * @return array<string, string|list<string>|null>
     */
    private static function payment(array $data, DocumentType $type): array
    {
        $allowed = $type->allowedPaymentKeys();
        $payment = [];

        if (array_key_exists('payment', $data) && $data['payment'] !== null) {
            $raw = DocumentSchema::object($data['payment'], 'The payment details are invalid.');
            DocumentSchema::assertKeys($raw, $allowed, 'The payment details contain unsupported fields.');

            foreach ($allowed as $key) {
                $payment[$key] = match ($key) {
                    'instructions', 'bankDetails', 'terms' => DocumentSchema::optionalString($raw, $key, config('documents.generation.max_text_length'), 'payment '.$key),
                    'methods' => self::methods($raw),
                    'method' => DocumentSchema::optionalString($raw, 'method', 80, 'payment method'),
                    'reference' => DocumentSchema::optionalString($raw, 'reference', 120, 'payment reference'),
                    default => throw new InvalidBusinessDocumentException('The payment details contain unsupported fields.'),
                };
            }
        }

        if ($payment === []) {
            foreach ($allowed as $key) {
                $payment[$key] = $key === 'methods' ? [] : null;
            }
        }

        return $payment;
    }

    /**
     * @return list<string>
     */
    private static function methods(array $data): array
    {
        if (! array_key_exists('methods', $data) || $data['methods'] === null) {
            return [];
        }

        if (! is_array($data['methods']) || ! array_is_list($data['methods'])) {
            throw new InvalidBusinessDocumentException('The payment methods are invalid.');
        }

        if (count($data['methods']) > 5) {
            throw new InvalidBusinessDocumentException('List up to five payment methods.');
        }

        $methods = [];
        foreach ($data['methods'] as $method) {
            if (! is_string($method)) {
                throw new InvalidBusinessDocumentException('The payment methods are invalid.');
            }

            $method = trim($method);
            if ($method === '') {
                continue;
            }

            if (mb_strlen($method) > 40) {
                throw new InvalidBusinessDocumentException('A payment method name is too long.');
            }

            $methods[] = $method;
        }

        return $methods;
    }

    private static function text(array $data, string $key): ?string
    {
        return DocumentSchema::optionalString($data, $key, config('documents.generation.max_text_length'), match ($key) {
            'notes' => 'notes',
            'terms' => 'terms and conditions',
            'scope' => 'scope of work',
            'deliveryTerms' => 'delivery terms',
            'validityConditions' => 'validity conditions',
            'thankYou' => 'thank-you message',
            'refundPolicy' => 'refund policy',
            default => 'text',
        });
    }

    /**
     * @return array{statement: string, signatureLabel: string, showDate: bool}|null
     */
    private static function acceptance(array $data): ?array
    {
        if (! array_key_exists('acceptance', $data) || $data['acceptance'] === null) {
            return null;
        }

        $acceptance = DocumentSchema::object($data['acceptance'], 'The acceptance section is invalid.');
        DocumentSchema::assertKeys($acceptance, ['statement', 'signatureLabel', 'showDate'], 'The acceptance section is invalid.');

        return [
            'statement' => DocumentSchema::requiredString($acceptance, 'statement', 1000, 'acceptance statement'),
            'signatureLabel' => DocumentSchema::requiredString($acceptance, 'signatureLabel', 80, 'signature label'),
            'showDate' => DocumentSchema::boolean($acceptance, 'showDate', true),
        ];
    }

    public function template(): DocumentTemplate
    {
        $template = (new DocumentTemplateRegistry)->find($this->template);

        if (! $template instanceof DocumentTemplate) {
            throw new InvalidBusinessDocumentException('Choose a supported template.');
        }

        return $template;
    }

    public function safeDownloadName(): string
    {
        $base = Str::slug($this->type->value.' '.$this->meta->number);

        return Str::limit($base !== '' ? $base : $this->type->value, 100, '').'.pdf';
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        $data = [
            'version' => self::SCHEMA_VERSION,
            'type' => $this->type->value,
            'currency' => $this->currency->value,
            'template' => $this->template,
            'paperSize' => $this->paperSize,
            'pricesIncludeTax' => $this->pricesIncludeTax,
            'accentColor' => $this->accentColor,
            'business' => $this->business->toArray(),
            'customer' => $this->customer->toArray(),
            'meta' => $this->meta->toArray(),
            'items' => array_map(fn (DocumentLine $line): array => $line->toArray(), $this->items),
            'documentDiscount' => $this->documentDiscount?->toArray(),
            'charges' => array_map(fn (DocumentCharge $charge): array => $charge->toArray(), $this->charges),
        ];

        if ($this->documentTax !== null) {
            $data['documentTax'] = $this->documentTax->toArray();
        }

        if ($this->fontFamily !== null) {
            $data['fontFamily'] = $this->fontFamily;
        }

        foreach ($this->type->allowedExtensionKeys() as $key) {
            $data[$key] = match ($key) {
                'notes' => $this->notes,
                'terms' => $this->terms,
                'scope' => $this->scope,
                'deliveryTerms' => $this->deliveryTerms,
                'validityConditions' => $this->validityConditions,
                'thankYou' => $this->thankYou,
                'refundPolicy' => $this->refundPolicy,
                'payment' => $this->payment,
                'amountPaidMinor' => $this->amountPaidMinor,
                'acceptance' => $this->acceptance,
                default => null,
            };
        }

        return $data;
    }
}
