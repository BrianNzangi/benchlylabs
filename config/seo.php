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

    /*
    |--------------------------------------------------------------------------
    | Open Graph Images
    |--------------------------------------------------------------------------
    |
    | Images uploaded in /admin/opengraph use this disk. The default local
    | disk serves public/uploads/opengraph. Set OG_IMAGE_DISK=s3 to store
    | them on Cloudflare R2 or another S3-compatible bucket.
    |
    */

    'open_graph' => [
        'disk' => env('OG_IMAGE_DISK', 'open_graph'),
        'fallback_image' => env('OG_FALLBACK_IMAGE', '/brand/benchly-labs-og.png'),
    ],

];
