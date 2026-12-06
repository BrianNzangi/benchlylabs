<?php

return [
    'retention_days' => (int) env('ANALYTICS_RETENTION_DAYS', 400),
    'maximum_report_days' => 366,
    'reporting_timezone' => 'UTC',

    'ai_sources' => [
        'chatgpt.com' => 'ChatGPT',
        'chatgpt' => 'ChatGPT',
        'openai.com' => 'ChatGPT',
        'claude.ai' => 'Claude',
        'claude' => 'Claude',
        'perplexity.ai' => 'Perplexity',
        'perplexity' => 'Perplexity',
        'copilot.microsoft.com' => 'Copilot',
        'copilot' => 'Copilot',
        'gemini.google.com' => 'Gemini',
        'gemini' => 'Gemini',
    ],

    'ai_visibility_engines' => [
        'ChatGPT',
        'Gemini',
        'Claude',
        'Perplexity',
        'Copilot',
        'Google AI Overviews',
    ],
];
