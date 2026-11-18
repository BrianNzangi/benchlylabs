<?php

return [
    'retention_days' => (int) env('ANALYTICS_RETENTION_DAYS', 400),
    'maximum_report_days' => 366,
    'reporting_timezone' => 'UTC',
];
