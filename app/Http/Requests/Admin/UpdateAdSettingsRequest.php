<?php

namespace App\Http\Requests\Admin;

use App\Support\Advertising\AdPlacement;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class UpdateAdSettingsRequest extends FormRequest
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
            'ads_enabled' => ['required', 'boolean'],
            'provider' => ['required', Rule::in(['adsense', 'managed', 'both'])],
            'adsense_client' => ['nullable', 'string', 'max:40', Rule::when($this->adsenseSelected(), ['regex:/^ca-pub-\d{16}$/'])],
            'adsense_slots' => ['array'],
            'adsense_slots.*' => ['nullable', 'string', 'max:30', Rule::when($this->adsenseSelected(), ['regex:/^\d+$/'])],
            'adsense_test_mode' => ['required', 'boolean'],
            'consent_required' => ['required', 'boolean'],
            'ads_txt_publisher' => ['nullable', 'string', 'max:40', Rule::when($this->adsenseSelected(), ['regex:/^pub-\d+$/'])],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'adsense_client.regex' => 'Enter a Google AdSense client ID in the form ca-pub- followed by 16 digits.',
            'adsense_slots.*.regex' => 'AdSense slot IDs must be numeric.',
            'ads_txt_publisher.regex' => 'Enter the ads.txt publisher ID in the form pub- followed by digits.',
        ];
    }

    /**
     * @return array<int, callable>
     */
    public function after(): array
    {
        return [function (Validator $validator): void {
            $data = $validator->getData();
            $placements = AdPlacement::all();
            $slots = array_filter((array) ($data['adsense_slots'] ?? []), fn (mixed $slot): bool => is_scalar($slot) && trim((string) $slot) !== '');
            $unknown = array_diff(array_keys((array) ($data['adsense_slots'] ?? [])), $placements);

            if ($unknown !== []) {
                $validator->errors()->add('adsense_slots', 'One or more slot placements are not recognised.');
            }

            if (($data['ads_enabled'] ?? false) && in_array($data['provider'] ?? '', ['adsense', 'both'], true)) {
                if (trim((string) ($data['adsense_client'] ?? '')) === '') {
                    $validator->errors()->add('adsense_client', 'A client ID is required when AdSense is enabled.');
                }

                if ($slots === []) {
                    $validator->errors()->add('adsense_slots', 'Configure at least one AdSense slot when AdSense is enabled.');
                }
            }
        }];
    }

    private function adsenseSelected(): bool
    {
        return in_array($this->input('provider'), ['adsense', 'both'], true);
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'ads_enabled' => $this->boolean('ads_enabled'),
            'adsense_test_mode' => $this->boolean('adsense_test_mode'),
            'consent_required' => $this->boolean('consent_required'),
            'adsense_client' => $this->filled('adsense_client') ? trim($this->string('adsense_client')->toString()) : null,
            'ads_txt_publisher' => $this->filled('ads_txt_publisher') ? trim($this->string('ads_txt_publisher')->toString()) : null,
        ]);
    }
}
