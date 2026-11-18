<?php

namespace App\Http\Requests\Tools\Pdf;

use App\Services\Pdf\Exceptions\PdfProcessingException;
use App\Services\Pdf\JpegInspection;
use App\Services\Pdf\JpegInspector;
use Closure;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\UploadedFile;
use Illuminate\Validation\Validator;
use LogicException;

final class InspectJpgToPdfRequest extends FormRequest
{
    /** @var array<int, JpegInspection> */
    private array $inspections = [];

    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'files' => ['required', 'array', 'min:1', 'max:'.config('pdf.jpg_to_pdf.max_images')],
            'files.*' => [
                'required',
                'file',
                'extensions:jpg,jpeg',
                'mimetypes:image/jpeg',
                'max:'.(config('tools.max_upload_size_mb') * 1024),
                function (string $attribute, mixed $value, Closure $fail): void {
                    if (! $value instanceof UploadedFile) {
                        $fail('One or more files are not valid JPG images.');

                        return;
                    }
                    try {
                        $inspection = app(JpegInspector::class)->inspect($value->getRealPath());
                    } catch (PdfProcessingException) {
                        $fail('One or more files are not valid JPG images.');

                        return;
                    }

                    if ($inspection->width > config('pdf.jpg_to_pdf.max_width') || $inspection->height > config('pdf.jpg_to_pdf.max_height') || $inspection->width * $inspection->height > config('pdf.jpg_to_pdf.max_pixels_per_image')) {
                        $fail('One or more JPG images are too large to process safely.');

                        return;
                    }

                    $index = (int) str($attribute)->afterLast('.')->toString();
                    $this->inspections[$index] = $inspection;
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

            $totalBytes = array_sum(array_map(static fn (UploadedFile $file): int => $file->getSize(), $this->orderedFiles()));
            if ($totalBytes > config('tools.max_operation_size_mb') * 1024 * 1024) {
                $validator->errors()->add('files', 'The combined JPG size may not exceed '.config('tools.max_operation_size_mb').' MB.');

                return;
            }

            $totalPixels = array_sum(array_map(static fn (JpegInspection $image): int => $image->width * $image->height, $this->inspections()));
            if ($totalPixels > config('pdf.jpg_to_pdf.max_total_pixels')) {
                $validator->errors()->add('files', 'The combined image dimensions are too large to process safely.');
            }
        }];
    }

    /** @return list<UploadedFile> */
    public function orderedFiles(): array
    {
        return array_values($this->file('files', []));
    }

    /** @return list<JpegInspection> */
    public function inspections(): array
    {
        $inspections = [];
        foreach (array_keys($this->orderedFiles()) as $index) {
            $inspection = $this->inspections[$index] ?? null;
            if (! $inspection instanceof JpegInspection) {
                throw new LogicException('A validated JPG inspection is missing.');
            }
            $inspections[] = $inspection;
        }

        return $inspections;
    }
}
