<?php

return [
    'notification_address' => env('CONTACT_NOTIFICATION_ADDRESS', 'privacy@benchlylabs.com'),
    'fallback_address' => env('CONTACT_FALLBACK_ADDRESS', 'privacy@benchlylabs.com'),
    'retention_days' => (int) env('CONTACT_RETENTION_DAYS', 365),
    'rate_limit' => (int) env('CONTACT_RATE_LIMIT', 3),
    'rate_window_minutes' => (int) env('CONTACT_RATE_WINDOW_MINUTES', 15),
    'min_seconds' => (int) env('CONTACT_MIN_SECONDS', 3),
    'subjects' => [
        'general' => 'General enquiry',
        'privacy' => 'Privacy or legal request',
        'bug' => 'Bug report',
        'feedback' => 'Feedback or feature request',
        'advertising' => 'Advertising',
    ],
];
