<?php

namespace App\Support\Documents;

final readonly class DocumentTemplate
{
    /**
     * @param  list<DocumentType>  $supportedTypes
     * @param  list<string>  $paperSizes
     * @param  array{top: float, right: float, bottom: float, left: float}  $margins
     * @param  array{title: float, heading: float, body: float, small: float}  $typography
     * @param  array{rowPadding: float, columnGap: float}  $table
     */
    public function __construct(
        public string $id,
        public string $name,
        public string $description,
        public array $supportedTypes,
        public array $paperSizes,
        public string $accentColor,
        public string $textColor,
        public string $mutedColor,
        public string $ruleColor,
        public array $margins,
        public array $typography,
        public array $table,
        public bool $showLogo,
        public bool $showPageNumbers,
    ) {}

    public function supports(DocumentType $type): bool
    {
        return in_array($type, $this->supportedTypes, true);
    }

    public function supportsPaper(string $paperSize): bool
    {
        return in_array($paperSize, $this->paperSizes, true);
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'description' => $this->description,
            'supportedTypes' => array_map(fn (DocumentType $type): string => $type->value, $this->supportedTypes),
            'paperSizes' => $this->paperSizes,
            'accentColor' => $this->accentColor,
            'textColor' => $this->textColor,
            'mutedColor' => $this->mutedColor,
            'ruleColor' => $this->ruleColor,
            'margins' => $this->margins,
            'typography' => $this->typography,
            'table' => $this->table,
            'showLogo' => $this->showLogo,
            'showPageNumbers' => $this->showPageNumbers,
        ];
    }
}
