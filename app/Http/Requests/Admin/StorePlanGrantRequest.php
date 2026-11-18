<?php

namespace App\Http\Requests\Admin;

use App\Enums\PlanGrantDuration;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StorePlanGrantRequest extends FormRequest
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
            'duration' => ['required', Rule::enum(PlanGrantDuration::class)],
            'reason' => ['nullable', 'string', 'max:500'],
            'user_id' => ['prohibited'],
            'plan' => ['prohibited'],
            'plan_code' => ['prohibited'],
            'source' => ['prohibited'],
            'starts_at' => ['prohibited'],
            'expires_at' => ['prohibited'],
            'revoked_at' => ['prohibited'],
            'created_by' => ['prohibited'],
            'created_by_user_id' => ['prohibited'],
        ];
    }

    protected function prepareForValidation(): void
    {
        if ($this->has('reason')) {
            $reason = trim($this->string('reason')->toString());
            $this->merge(['reason' => $reason === '' ? null : $reason]);
        }
    }
}
