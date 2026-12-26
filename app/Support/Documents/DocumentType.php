<?php

namespace App\Support\Documents;

enum DocumentType: string
{
    case Invoice = 'invoice';
    case Receipt = 'receipt';
    case Quotation = 'quotation';

    public function label(): string
    {
        return match ($this) {
            self::Invoice => 'Invoice',
            self::Receipt => 'Receipt',
            self::Quotation => 'Quotation',
        };
    }

    public function toolId(): string
    {
        return match ($this) {
            self::Invoice => 'invoice-generator',
            self::Receipt => 'receipt-generator',
            self::Quotation => 'quotation-generator',
        };
    }

    public function numberLabel(): string
    {
        return $this->label().' number';
    }

    public function defaultTemplate(): string
    {
        return 'standard';
    }

    public function requiresCustomerName(): bool
    {
        return $this !== self::Receipt;
    }

    /** @return list<string> */
    public function allowedMetaKeys(): array
    {
        return match ($this) {
            self::Invoice => ['number', 'issueDate', 'dueDate', 'reference', 'purchaseOrder'],
            self::Receipt => ['number', 'issueDate', 'paymentDate', 'reference'],
            self::Quotation => ['number', 'issueDate', 'validUntil', 'reference', 'projectName'],
        };
    }

    /** @return list<string> */
    public function allowedPaymentKeys(): array
    {
        return match ($this) {
            self::Invoice => ['instructions', 'bankDetails', 'methods', 'terms'],
            self::Receipt => ['method', 'reference'],
            self::Quotation => ['terms'],
        };
    }

    /** @return list<string> */
    public function allowedExtensionKeys(): array
    {
        return match ($this) {
            self::Invoice => ['notes', 'terms', 'payment', 'amountPaidMinor'],
            self::Receipt => ['notes', 'thankYou', 'refundPolicy', 'payment', 'amountPaidMinor'],
            self::Quotation => ['notes', 'terms', 'scope', 'deliveryTerms', 'validityConditions', 'acceptance', 'payment'],
        };
    }

    public function dateLabel(string $key): string
    {
        return match ($key) {
            'issueDate' => 'Issue date',
            'dueDate' => 'Due date',
            'validUntil' => 'Valid until',
            'paymentDate' => 'Payment date',
            default => 'Date',
        };
    }
}
