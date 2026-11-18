<?php

namespace App\Http\Requests\Admin;

use App\Models\Advertisement;
use App\Support\Advertising\AdPlacement;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class AdvertisementRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->is_admin === true;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:120'],
            'provider' => ['required', Rule::in(['awin', 'custom'])],
            'placement' => ['required', Rule::in(AdPlacement::all())],
            'format' => ['required', Rule::in(['image', 'link', 'html'])],
            'target_url' => ['nullable', 'url:https', 'max:2048'],
            'image_url' => ['nullable', 'url:https', 'max:2048'],
            'alt_text' => ['nullable', 'string', 'max:200'],
            'creative_html' => ['nullable', 'string', 'max:20480'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'is_active' => ['required', 'boolean'],
            'starts_at' => ['nullable', 'date'],
            'ends_at' => array_filter(['nullable', 'date', $this->filled('starts_at') ? 'after:starts_at' : null]),
            'priority' => ['required', 'integer', 'min:0', 'max:100000'],
            'clicks' => ['prohibited'],
            'created_by_user_id' => ['prohibited'],
            'image_path' => ['prohibited'],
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

            $ad = $this->route('ad');
            $ad = $ad instanceof Advertisement ? $ad : null;
            $format = (string) $this->input('format');

            if ($format === 'image') {
                $hasImage = $this->hasFile('image') || $this->filled('image_url') || $ad?->image_path !== null;

                if (! $hasImage) {
                    $validator->errors()->add('image', 'Upload an image or provide an HTTPS image URL.');
                }

                if (! $this->filled('alt_text')) {
                    $validator->errors()->add('alt_text', 'Alt text is required for image ads.');
                }

                if (! $this->filled('target_url')) {
                    $validator->errors()->add('target_url', 'A destination URL is required for image ads.');
                }
            }

            if ($format === 'link' && ! $this->filled('target_url')) {
                $validator->errors()->add('target_url', 'A destination URL is required for link ads.');
            }

            if ($format === 'html' && ! $this->filled('creative_html')) {
                $validator->errors()->add('creative_html', 'Paste the AWIN creative snippet.');
            }
        }];
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'is_active' => $this->boolean('is_active'),
            'target_url' => $this->filled('target_url') ? trim($this->string('target_url')->toString()) : null,
            'image_url' => $this->filled('image_url') ? trim($this->string('image_url')->toString()) : null,
            'alt_text' => $this->filled('alt_text') ? trim($this->string('alt_text')->toString()) : null,
            'creative_html' => $this->filled('creative_html') ? trim($this->string('creative_html')->toString()) : null,
            'priority' => $this->filled('priority') ? (int) $this->input('priority') : 0,
        ]);
    }
}
