<?php

namespace App\Services\Tools;

use Illuminate\Support\Str;
use InvalidArgumentException;

final readonly class ToolOperation
{
    public function __construct(public string $id)
    {
        if (! Str::isUuid($id)) {
            throw new InvalidArgumentException('Invalid operation identifier.');
        }
    }

    public function rootPath(): string
    {
        return $this->id;
    }

    public function inputPath(int $position): string
    {
        if ($position < 1 || $position > config('tools.max_files_per_operation')) {
            throw new InvalidArgumentException('Invalid input position.');
        }

        return $this->rootPath().DIRECTORY_SEPARATOR.'input'.DIRECTORY_SEPARATOR.sprintf('input-%03d.pdf', $position);
    }

    public function imageInputPath(int $position): string
    {
        if ($position < 1 || $position > config('pdf.jpg_to_pdf.max_images')) {
            throw new InvalidArgumentException('Invalid image input position.');
        }

        return $this->rootPath().DIRECTORY_SEPARATOR.'input'.DIRECTORY_SEPARATOR.sprintf('image-%03d.jpg', $position);
    }

    public function compressedImageInputPath(string $extension): string
    {
        if (! in_array($extension, ['jpg', 'png', 'webp'], true)) {
            throw new InvalidArgumentException('Invalid image extension.');
        }

        return $this->rootPath().DIRECTORY_SEPARATOR.'input'.DIRECTORY_SEPARATOR.'input-001.'.$extension;
    }

    public function documentInputPath(int $position): string
    {
        if ($position < 1 || $position > config('tools.max_files_per_operation')) {
            throw new InvalidArgumentException('Invalid input position.');
        }

        return $this->rootPath().DIRECTORY_SEPARATOR.'input'.DIRECTORY_SEPARATOR.sprintf('input-%03d.docx', $position);
    }

    public function assetInputPath(int $position, string $extension): string
    {
        if ($position < 1 || $position > config('pdf.create.max_images') || ! in_array($extension, ['jpg', 'png', 'webp'], true)) {
            throw new InvalidArgumentException('Invalid asset position.');
        }

        return $this->rootPath().DIRECTORY_SEPARATOR.'input'.DIRECTORY_SEPARATOR.sprintf('asset-%03d.%s', $position, $extension);
    }

    public function workPath(string $name): string
    {
        if (! preg_match('/\A[a-zA-Z0-9][a-zA-Z0-9._-]*\z/', $name)) {
            throw new InvalidArgumentException('Invalid work directory name.');
        }

        return $this->rootPath().DIRECTORY_SEPARATOR.'work'.DIRECTORY_SEPARATOR.$name;
    }

    public function outputPath(string $name = 'result.pdf'): string
    {
        if (! preg_match('/\A(?:images'.preg_quote(DIRECTORY_SEPARATOR, '/').')?[a-zA-Z0-9][a-zA-Z0-9._-]*\.(pdf|docx|doc|zip|jpg|png|webp)\z/', $name)) {
            throw new InvalidArgumentException('Invalid output name.');
        }

        return $this->rootPath().DIRECTORY_SEPARATOR.'output'.DIRECTORY_SEPARATOR.$name;
    }

    public function metadataPath(): string
    {
        return $this->rootPath().DIRECTORY_SEPARATOR.'operation.json';
    }

    public function processingMarkerPath(): string
    {
        return $this->rootPath().DIRECTORY_SEPARATOR.'.processing';
    }
}
