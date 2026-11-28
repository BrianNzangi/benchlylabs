<?php

namespace App\Http\Controllers;

use App\Support\Seo\LlmsTxt;
use Illuminate\Http\Response;

final class LlmsTxtController extends Controller
{
    public function __invoke(LlmsTxt $llms): Response
    {
        return response($llms->render(), 200, ['Content-Type' => 'text/plain; charset=UTF-8']);
    }
}
