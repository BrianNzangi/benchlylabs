<?php

namespace App\Http\Requests\Admin;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class RevokePlanGrantRequest extends FormRequest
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
            'reason' => ['nullable', 'string', 'max:500'],
            'user_id' => ['prohibited'],
            'plan' => ['prohibited'],
            'plan_code' => ['prohibited'],
            'source' => ['prohibited'],
            'revoked_at' => ['prohibited'],
            'revoked_by' => ['prohibited'],
            'revoked_by_user_id' => ['prohibited'],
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
