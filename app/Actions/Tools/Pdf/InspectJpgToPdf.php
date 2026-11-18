<?php

namespace App\Actions\Tools\Pdf;

use App\Services\Pdf\JpegInspection;
use App\Services\Tools\ToolOperationManager;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;
use Throwable;

final readonly class InspectJpgToPdf
{
    public function __construct(private ToolOperationManager $operations) {}

    /** @param list<UploadedFile> $files @param list<JpegInspection> $inspections */
    public function handle(array $files, array $inspections): JpgToPdfInspectionResult
    {
        if ($files === [] || count($files) !== count($inspections) || count($files) > config('pdf.jpg_to_pdf.max_images')) {
            throw new \InvalidArgumentException('A valid set of JPG images is required.');
        }

        $operation = $this->operations->create('jpg-to-pdf');

        try {
            $storedItems = [];
            $safeItems = [];
            foreach ($files as $index => $file) {
                $position = $index + 1;
                $inspection = $inspections[$index];
                $this->operations->storeImageInput($operation, $file, $position);
                $id = 'image-'.$position;
                $name = Str::limit(basename(str_replace(['\\', '/'], '', $file->getClientOriginalName())), 150, '');
                $storedItems[] = [
                    'id' => $id,
                    'position' => $position,
                    'name' => $name,
                    'size' => $inspection->size,
                    'width' => $inspection->width,
                    'height' => $inspection->height,
                    'orientation' => $inspection->orientation,
                    'channels' => $inspection->channels,
                ];
                $safeItems[] = [
                    'id' => $id,
                    'name' => $name,
                    'fileSize' => $inspection->size,
                    'width' => $inspection->width,
                    'height' => $inspection->height,
                    'orientation' => $inspection->orientation,
                ];
            }

            $state = $this->operations->markImagesInspected($operation, $storedItems);

            return new JpgToPdfInspectionResult(
                $operation->id,
                $state['capability'],
                $safeItems,
                array_sum(array_column($safeItems, 'fileSize')),
                $state['expires_at'],
            );
        } catch (Throwable $exception) {
            $this->operations->fail($operation);

            throw $exception;
        }
    }
}
