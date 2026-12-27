<?php

namespace App\Http\Requests\Admin;

use App\Services\Tools\ToolImageProcessor;
use App\Support\Tools\ToolRegistry;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\UploadedFile;
use Illuminate\Validation\Validator;
use InvalidArgumentException;

class ToolAssetRequest extends FormRequest
{
    public function authorize(): bool
    {
        if ($this->user()?->is_admin !== true) {
            return false;
        }

        abort_if(app(ToolRegistry::class)->find((string) $this->route('tool')) === null, 404);

        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'icon' => ['nullable', 'file', 'max:'.(int) config('tools.assets.icon_max_kilobytes', 1024)],
            'icon_background' => ['required', 'regex:/^#[0-9A-F]{6}$/'],
            'remove_icon' => ['nullable', 'boolean'],
            'artwork' => ['nullable', 'file', 'max:'.(int) config('tools.assets.artwork_max_kilobytes', 4096)],
            'artwork_alt' => ['nullable', 'string', 'max:200'],
            'remove_artwork' => ['nullable', 'boolean'],
            'og_title' => ['nullable', 'string', 'max:120'],
            'og_description' => ['nullable', 'string', 'max:300'],
            'og_image' => ['nullable', 'file', 'max:'.(int) config('tools.assets.open_graph_max_kilobytes', 4096)],
            'og_image_alt' => ['nullable', 'string', 'max:200'],
            'remove_og_image' => ['nullable', 'boolean'],
        ];
    }

    /**
     * @return array<int, callable>
     */
    public function after(): array
    {
        return [function (Validator $validator): void {
            if ($validator->errors()->isNotEmpty()) {
                return;
            }

            $processor = app(ToolImageProcessor::class);

            foreach (['icon' => 'icon', 'artwork' => 'artwork', 'og_image' => 'og'] as $field => $kind) {
                $file = $this->file($field);

                if (! $file instanceof UploadedFile) {
                    continue;
                }

                try {
                    $processor->prepare($file, $kind);
                } catch (InvalidArgumentException $exception) {
                    $validator->errors()->add($field, $exception->getMessage());
                }
            }
        }];
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'icon_background' => strtoupper(trim((string) $this->input('icon_background', ''))),
            'remove_icon' => $this->boolean('remove_icon'),
            'remove_artwork' => $this->boolean('remove_artwork'),
            'remove_og_image' => $this->boolean('remove_og_image'),
            'artwork_alt' => $this->filled('artwork_alt') ? trim($this->string('artwork_alt')->toString()) : null,
            'og_title' => $this->filled('og_title') ? trim($this->string('og_title')->toString()) : null,
            'og_description' => $this->filled('og_description') ? trim($this->string('og_description')->toString()) : null,
            'og_image_alt' => $this->filled('og_image_alt') ? trim($this->string('og_image_alt')->toString()) : null,
        ]);
    }
}
