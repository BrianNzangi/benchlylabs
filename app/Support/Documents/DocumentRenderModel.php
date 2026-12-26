<?php

namespace App\Support\Documents;

/**
 * Converts a validated document and its authoritative totals into a neutral
 * render model. The Python renderer only performs typography and pagination;
 * every number, date and label is resolved here so the browser preview and the
 * exported PDF cannot disagree.
 */
final readonly class DocumentRenderModel
{
    public function __construct(
        private BusinessDocument $document,
        private DocumentTotals $totals,
    ) {}

    /** @return array<string, mixed> */
    public function toArray(): array
    {
        $template = $this->document->template();
        $paper = config('documents.generation.paper_sizes')[$this->document->paperSize];
        $templateArray = $template->toArray();

        if ($this->document->accentColor !== null) {
            $templateArray['accentColor'] = $this->document->accentColor;
        }

        return [
            'page' => [
                'size' => $this->document->paperSize,
                'label' => $paper['label'],
                'width' => (float) $paper['width'],
                'height' => (float) $paper['height'],
            ],
            'template' => $templateArray,
            'title' => mb_strtoupper($this->document->type->label()),
            'documentNumber' => [
                'label' => $this->document->type->numberLabel(),
                'value' => $this->document->meta->number,
            ],
            'meta' => $this->metaRows(),
            'business' => $this->businessBlock(),
            'customer' => $this->customerBlock(),
            'items' => $this->items(),
            'totals' => $this->totals(),
            'sections' => $this->sections(),
            'acceptance' => $this->document->acceptance,
            'footer' => [
                'showPageNumbers' => $template->showPageNumbers,
            ],
            'pricesIncludeTax' => $this->document->pricesIncludeTax,
        ];
    }

    /** @return list<array{label: string, value: string}> */
    private function metaRows(): array
    {
        $rows = [[
            'label' => $this->document->type->dateLabel('issueDate'),
            'value' => DocumentFormatter::date($this->document->meta->issueDate),
        ]];

        foreach (['dueDate', 'validUntil', 'paymentDate', 'reference', 'purchaseOrder', 'projectName'] as $key) {
            $value = $this->document->meta->get($key);
            if ($value === null) {
                continue;
            }

            $rows[] = [
                'label' => match ($key) {
                    'dueDate' => 'Due date',
                    'validUntil' => 'Valid until',
                    'paymentDate' => 'Payment date',
                    'reference' => 'Reference',
                    'purchaseOrder' => 'Purchase order',
                    'projectName' => 'Project',
                    default => $key,
                },
                'value' => in_array($key, ['dueDate', 'validUntil', 'paymentDate'], true)
                    ? DocumentFormatter::date($value)
                    : $value,
            ];
        }

        $paymentMethod = $this->document->payment['method'] ?? null;
        if (is_string($paymentMethod) && $paymentMethod !== '') {
            $rows[] = ['label' => 'Payment method', 'value' => $paymentMethod];
        }

        return $rows;
    }

    /** @return array{name: string, lines: list<string>} */
    private function businessBlock(): array
    {
        $business = $this->document->business;
        $lines = $business->addressLines;

        $contact = array_filter([
            $business->email,
            $business->phone,
            $business->website,
        ], fn (?string $value): bool => $value !== null && $value !== '');

        if ($contact !== []) {
            $lines[] = implode('  ·  ', $contact);
        }

        if ($business->taxId !== null) {
            $lines[] = 'Tax ID: '.$business->taxId;
        }

        return [
            'name' => $business->company ?? $business->name ?? '',
            'lines' => $lines,
        ];
    }

    /** @return array{label: string, name: string, lines: list<string>} */
    private function customerBlock(): array
    {
        $customer = $this->document->customer;
        $lines = $customer->addressLines;

        if ($customer->company !== null && $customer->name !== null) {
            $lines = [$customer->name, ...$lines];
        }

        $contact = array_filter([$customer->email, $customer->phone], fn (?string $value): bool => $value !== null && $value !== '');
        if ($contact !== []) {
            $lines[] = implode('  ·  ', $contact);
        }

        if ($customer->taxId !== null) {
            $lines[] = 'Tax ID: '.$customer->taxId;
        }

        return [
            'label' => match ($this->document->type) {
                DocumentType::Invoice => 'Bill to',
                DocumentType::Receipt => 'Customer',
                DocumentType::Quotation => 'Prepared for',
            },
            'name' => $customer->displayName() ?? '',
            'lines' => $lines,
        ];
    }

    /** @return array<string, mixed> */
    private function items(): array
    {
        $currency = $this->totals->currency;

        $rows = array_map(fn (DocumentTotalsLine $line): array => [
            'description' => $line->description,
            'quantity' => DocumentFormatter::quantity($line->quantityMilli),
            'unit' => $line->unit,
            'unitPrice' => DocumentFormatter::money($line->unitPriceMinor, $currency),
            'discount' => $line->discountMinor > 0 ? DocumentFormatter::money($line->discountMinor, $currency) : null,
            'tax' => $line->taxRateBps > 0 ? DocumentFormatter::rate($line->taxRateBps) : null,
            'total' => DocumentFormatter::money($line->totalMinor, $currency),
        ], $this->totals->lines);

        return [
            'showUnit' => $this->totals->lines !== [] && array_filter($this->totals->lines, fn (DocumentTotalsLine $line): bool => $line->unit !== null) !== [],
            'showDiscount' => array_filter($rows, fn (array $row): bool => $row['discount'] !== null) !== [],
            'showTax' => array_filter($rows, fn (array $row): bool => $row['tax'] !== null) !== [],
            'rows' => $rows,
        ];
    }

    /** @return array{rows: list<array{label: string, value: string, emphasis: bool}>, balanceRows: list<array{label: string, value: string, emphasis: bool}>} */
    private function totals(): array
    {
        $currency = $this->totals->currency;
        $money = fn (int $amount): string => DocumentFormatter::money($amount, $currency);
        $rows = [];

        $rows[] = [
            'label' => $this->document->pricesIncludeTax ? 'Subtotal (incl. tax)' : 'Subtotal',
            'value' => $money($this->totals->grossSubtotalMinor),
            'emphasis' => false,
        ];

        if ($this->totals->discountTotalMinor > 0) {
            $rows[] = [
                'label' => 'Discount',
                'value' => '-'.$money($this->totals->discountTotalMinor),
                'emphasis' => false,
            ];
        }

        if ($this->totals->taxTotalMinor > 0) {
            $multiple = count($this->totals->taxBreakdown) > 1;
            foreach ($this->totals->taxBreakdown as $breakdown) {
                if ($breakdown['taxMinor'] === 0) {
                    continue;
                }

                $rows[] = [
                    'label' => ($this->document->pricesIncludeTax ? 'Tax included' : 'Tax')
                        .($multiple ? ' ('.DocumentFormatter::rate($breakdown['rateBps']).')' : ''),
                    'value' => $money($breakdown['taxMinor']),
                    'emphasis' => false,
                ];
            }
        }

        foreach ($this->document->charges as $charge) {
            $rows[] = [
                'label' => $charge->label,
                'value' => $money($charge->amountMinor),
                'emphasis' => false,
            ];
        }

        $rows[] = [
            'label' => 'Total',
            'value' => $money($this->totals->grandTotalMinor),
            'emphasis' => true,
        ];

        $balanceRows = [];
        $paid = $this->totals->amountPaidMinor;

        if ($this->document->type === DocumentType::Receipt) {
            if ($paid > 0) {
                $balanceRows[] = ['label' => 'Amount received', 'value' => $money($paid), 'emphasis' => false];
            }

            if ($this->totals->changeMinor > 0) {
                $balanceRows[] = ['label' => 'Change returned', 'value' => $money($this->totals->changeMinor), 'emphasis' => false];
            }

            if ($this->totals->balanceDueMinor > 0) {
                $balanceRows[] = ['label' => 'Balance due', 'value' => $money($this->totals->balanceDueMinor), 'emphasis' => true];
            }
        }

        if ($this->document->type === DocumentType::Invoice && $paid > 0) {
            $balanceRows[] = ['label' => 'Amount paid', 'value' => $money($paid), 'emphasis' => false];
            $balanceRows[] = ['label' => 'Balance due', 'value' => $money($this->totals->balanceDueMinor), 'emphasis' => true];
        }

        return ['rows' => $rows, 'balanceRows' => $balanceRows];
    }

    /** @return list<array{title: string, body: string}> */
    private function sections(): array
    {
        $sections = [];
        $document = $this->document;

        $payment = $document->payment;
        $methods = $payment['methods'] ?? [];
        $add = function (string $title, mixed $body) use (&$sections): void {
            if (is_string($body) && trim($body) !== '') {
                $sections[] = ['title' => $title, 'body' => $body];
            }
        };

        switch ($document->type) {
            case DocumentType::Invoice:
                $add('Payment instructions', $payment['instructions'] ?? null);
                $add('Bank details', $payment['bankDetails'] ?? null);
                if (is_array($methods) && $methods !== []) {
                    $add('Payment methods', implode(', ', $methods));
                }
                $add('Payment terms', $payment['terms'] ?? null);
                $add('Notes', $document->notes);
                $add('Terms and conditions', $document->terms);
                break;

            case DocumentType::Receipt:
                $add('Notes', $document->notes);
                $add('Thank you', $document->thankYou);
                $add('Refund and return policy', $document->refundPolicy);
                break;

            case DocumentType::Quotation:
                $add('Scope of work', $document->scope);
                $add('Payment terms', $payment['terms'] ?? null);
                $add('Delivery terms', $document->deliveryTerms);
                $add('Validity', $document->validityConditions);
                $add('Notes', $document->notes);
                $add('Terms and conditions', $document->terms);
                break;
        }

        return $sections;
    }
}
