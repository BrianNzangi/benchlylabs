<?php

namespace App\Http\Requests\Tools\Pdf;

use App\Rules\ValidDocx;
use App\Services\Pdf\DocxInspection;
use Closure;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\UploadedFile;
use Illuminate\Validation\Rules\File;
use Illuminate\Validation\Validator;
use LogicException;

final class InspectWordToPdfRequest extends FormRequest
{
    /** @var array<int, ValidDocx> */
    private array $docxRules = [];

    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'files' => ['required', 'array', 'min:1', 'max:'.config('documents.word_to_pdf.max_files')],
            'files.*' => [
                'required',
                'file',
                File::types(['docx'])->max(config('documents.word_to_pdf.max_file_size_mb') * 1024),
                function (string $attribute, mixed $value, Closure $fail): void {
                    $index = (int) str($attribute)->afterLast('.')->toString();
                    $rule = app(ValidDocx::class);
                    $this->docxRules[$index] = $rule;
                    $rule->validate($attribute, $value, $fail);
                },
            ],
        ];
    }

    public function messages(): array
    {
        return ['files.*.mimes' => 'Only .docx Word documents are supported.'];
    }

    public function after(): array
    {
        return [function (Validator $validator): void {
            if ($validator->errors()->isNotEmpty()) {
                return;
            }

            $totalBytes = array_sum(array_map(
                static fn (UploadedFile $file): int => (int) $file->getSize(),
                $this->orderedFiles(),
            ));

            if ($totalBytes > config('documents.word_to_pdf.max_total_size_mb') * 1024 * 1024) {
                $validator->errors()->add('files', 'The combined DOCX size may not exceed '.config('documents.word_to_pdf.max_total_size_mb').' MB.');
            }
        }];
    }

    /** @return list<UploadedFile> */
    public function orderedFiles(): array
    {
        return array_values($this->file('files', []));
    }

    /** @return list<DocxInspection> */
    public function inspections(): array
    {
        $inspections = [];

        foreach (array_keys($this->orderedFiles()) as $index) {
            $inspection = $this->docxRules[$index]->inspection() ?? null;

            if (! $inspection instanceof DocxInspection) {
                throw new LogicException('A validated DOCX inspection is missing.');
            }

            $inspections[] = $inspection;
        }

        return $inspections;
    }
}
