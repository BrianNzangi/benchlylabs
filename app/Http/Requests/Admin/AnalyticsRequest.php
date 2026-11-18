<?php

namespace App\Http\Requests\Admin;

use Closure;
use DateTimeImmutable;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AnalyticsRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()?->is_admin === true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'preset' => ['required', Rule::in(['today', '7d', '30d', '90d', 'custom'])],
            'start' => ['required', 'date_format:Y-m-d'],
            'end' => [
                'required', 'date_format:Y-m-d', 'after_or_equal:start',
                function (string $attribute, mixed $value, Closure $fail): void {
                    $start = DateTimeImmutable::createFromFormat('!Y-m-d', (string) $this->input('start'));
                    $end = DateTimeImmutable::createFromFormat('!Y-m-d', (string) $value);
                    if ($start === false || $end === false) {
                        return;
                    }
                    if ((int) $start->diff($end)->format('%a') + 1 > config('analytics.maximum_report_days')) {
                        $fail('The reporting range may not exceed '.config('analytics.maximum_report_days').' days.');
                    }
                },
            ],
        ];
    }

    protected function prepareForValidation(): void
    {
        $preset = $this->string('preset', '30d')->toString();
        if ($preset === 'custom' || ! in_array($preset, ['today', '7d', '30d', '90d'], true)) {
            return;
        }
        $days = match ($preset) {
            'today' => 1, '7d' => 7, '90d' => 90, default => 30
        };
        $end = now(config('analytics.reporting_timezone'))->startOfDay();
        $this->merge(['preset' => $preset, 'start' => $end->copy()->subDays($days - 1)->toDateString(), 'end' => $end->toDateString()]);
    }
}
