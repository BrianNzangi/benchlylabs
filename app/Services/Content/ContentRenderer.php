<?php

namespace App\Services\Content;

use Illuminate\Support\Str;

final class ContentRenderer
{
    public function render(string $markdown): string
    {
        return Str::markdown($markdown, ['html_input' => 'strip', 'allow_unsafe_links' => false]);
    }
}
