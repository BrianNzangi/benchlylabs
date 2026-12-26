<?php

namespace App\Http\Requests\Tools\Pdf;

use App\Rules\ValidPdf;
use App\Services\Pdf\PdfInspection;
use Closure;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\UploadedFile;
use Illuminate\Validation\Validator;
use LogicException;

class MergePdfRequest extends FormRequest
{
    /** @var array<int, ValidPdf> */
    private array $pdfRules = [];

    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'output_name' => ['nullable', 'string', 'max:100'],
            'files' => ['required', 'array', 'min:2', 'max:'.config('tools.max_files_per_operation')],
            'files.*' => [
                'required',
                'file',
                'mimetypes:application/pdf,application/x-pdf',
                'max:'.(config('tools.max_upload_size_mb') * 1024),
                function (string $attribute, mixed $value, Closure $fail): void {
                    $index = (int) str($attribute)->afterLast('.')->toString();
                    $rule = app(ValidPdf::class);
                    $this->pdfRules[$index] = $rule;
                    $rule->validate($attribute, $value, $fail);
                },
            ],
        ];
    }

    public function after(): array
    {
        return [function (Validator $validator): void {
            if ($validator->errors()->isNotEmpty()) {
                return;
            }

            $totalBytes = array_sum(array_map(
                static fn (UploadedFile $file): int => $file->getSize(),
                $this->orderedFiles(),
            ));

            if ($totalBytes > config('tools.max_operation_size_mb') * 1024 * 1024) {
                $validator->errors()->add(
                    'files',
                    'The combined PDF size may not exceed '.config('tools.max_operation_size_mb').' MB.',
                );

                return;
            }

            foreach ($this->inspections() as $index => $inspection) {
                if ($inspection->encrypted) {
                    $validator->errors()->add(
                        "files.$index",
                        'Encrypted PDFs are not supported. Remove the password and try again.',
                    );
                }
            }
        }];
    }

    public function outputName(): string
    {
        $name = trim((string) $this->string('output_name'));

        return $name !== '' ? $name : 'merged';
    }

    /** @return list<UploadedFile> */
    public function orderedFiles(): array
    {
        return array_values($this->file('files', []));
    }

    /** @return list<PdfInspection> */
    public function inspections(): array
    {
        $inspections = [];

        foreach (array_keys($this->orderedFiles()) as $index) {
            $inspection = $this->pdfRules[$index]->inspection() ?? null;

            if (! $inspection instanceof PdfInspection) {
                throw new LogicException('A validated PDF inspection is missing.');
            }

            $inspections[] = $inspection;
        }

        return $inspections;
    }
}
