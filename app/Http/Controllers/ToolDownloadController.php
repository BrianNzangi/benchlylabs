<?php

namespace App\Http\Controllers;

use App\Services\Tools\ToolDownload;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ToolDownloadController extends Controller
{
    /**
     * Handle the incoming request.
     */
    public function __invoke(Request $request, string $operation, string $token, ToolDownload $download, ?string $output = null): StreamedResponse
    {
        return $download->response($operation, $token, $output);
    }
}
