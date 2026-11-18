<?php

namespace App\Enums;

enum UsageMeasurementEvent: string
{
    case Started = 'started';
    case Succeeded = 'succeeded';
    case Failed = 'failed';
    case DownloadDelivered = 'download_delivered';
    case Unsupported = 'unsupported';
}
