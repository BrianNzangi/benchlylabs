<?php

return [

    /*
    |--------------------------------------------------------------------------
    | AI Crawler Policy
    |--------------------------------------------------------------------------
    |
    | Search and answer-engine crawlers are always allowed. Training crawlers
    | are allowed by default because this site has no paywalled content and
    | broader inclusion improves the chance of being named by an assistant.
    | Set SEO_ALLOW_AI_TRAINING=false to opt out without a code change.
    |
    */

    'allow_ai_training' => (bool) env('SEO_ALLOW_AI_TRAINING', true),

    'ai_search_crawlers' => [
        'OAI-SearchBot',
        'ChatGPT-User',
        'Claude-SearchBot',
        'Claude-User',
        'PerplexityBot',
        'Perplexity-User',
    ],

    'ai_training_crawlers' => [
        'GPTBot',
        'ClaudeBot',
        'Google-Extended',
        'CCBot',
        'Applebot-Extended',
        'Amazonbot',
        'meta-externalagent',
    ],

];
