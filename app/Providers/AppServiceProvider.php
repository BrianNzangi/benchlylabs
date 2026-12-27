<?php

namespace App\Providers;

use App\Contracts\Documents\DocumentRenderer;
use App\Contracts\Pdf\DocxToDocConverter;
use App\Contracts\Pdf\ImagePdfCreator;
use App\Contracts\Pdf\PdfCompressor;
use App\Contracts\Pdf\PdfDocumentComposer;
use App\Contracts\Pdf\PdfOcrProcessor;
use App\Contracts\Pdf\PdfPageNumberer;
use App\Contracts\Pdf\PdfRenderer;
use App\Contracts\Pdf\PdfToWordConverter;
use App\Contracts\Pdf\PdfWatermarker;
use App\Contracts\Pdf\WordToPdfConverter;
use App\Mail\Transport\PlunkTransport;
use App\Services\Documents\PythonDocumentRenderer;
use App\Services\Pdf\Contracts\PdfProcessor;
use App\Services\Pdf\LibreOfficeDocxToDocConverter;
use App\Services\Pdf\LibreOfficeWordToPdfConverter;
use App\Services\Pdf\MuPdfCompressor;
use App\Services\Pdf\NativeJpegPdfCreator;
use App\Services\Pdf\OcrMyPdfProcessor;
use App\Services\Pdf\PopplerPdfRenderer;
use App\Services\Pdf\PythonPdfDocumentComposer;
use App\Services\Pdf\PythonPdfPageNumberer;
use App\Services\Pdf\PythonPdfToWordConverter;
use App\Services\Pdf\PythonPdfWatermarker;
use App\Services\Pdf\QpdfProcessor;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;
use Inertia\ExceptionResponse;
use Inertia\Inertia;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->bind(PdfProcessor::class, QpdfProcessor::class);
        $this->app->bind(PdfRenderer::class, PopplerPdfRenderer::class);
        $this->app->bind(ImagePdfCreator::class, NativeJpegPdfCreator::class);
        $this->app->bind(PdfCompressor::class, MuPdfCompressor::class);
        $this->app->bind(PdfOcrProcessor::class, OcrMyPdfProcessor::class);
        $this->app->bind(PdfToWordConverter::class, PythonPdfToWordConverter::class);
        $this->app->bind(DocxToDocConverter::class, LibreOfficeDocxToDocConverter::class);
        $this->app->bind(WordToPdfConverter::class, LibreOfficeWordToPdfConverter::class);
        $this->app->bind(PdfPageNumberer::class, PythonPdfPageNumberer::class);
        $this->app->bind(PdfWatermarker::class, PythonPdfWatermarker::class);
        $this->app->bind(PdfDocumentComposer::class, PythonPdfDocumentComposer::class);
        $this->app->bind(DocumentRenderer::class, PythonDocumentRenderer::class);
    }

    public function boot(): void
    {
        Mail::extend('plunk', fn (array $config): PlunkTransport => new PlunkTransport);
        RateLimiter::for('admin-login', fn (Request $request) => Limit::perMinute(5)->by(
            Str::transliterate(Str::lower($request->string('email')->toString())).'|'.$request->ip(),
        ));
        RateLimiter::for('admin-login-ip', fn (Request $request) => Limit::perMinute(20)->by((string) $request->ip()));
        RateLimiter::for('admin-plan-mutations', fn (Request $request) => Limit::perMinute(10)->by(($request->user()?->getAuthIdentifier() ?? 'guest').'|'.$request->ip()));
        RateLimiter::for('tools', fn (Request $request) => Limit::perMinute(config('tools.rate_limits.operations_per_minute'))->by($request->ip()));
        RateLimiter::for('tool-download', fn (Request $request) => Limit::perMinute(config('tools.rate_limits.downloads_per_minute'))->by($request->ip()));
        RateLimiter::for('pdf-render', fn (Request $request) => Limit::perMinute(config('tools.rate_limits.pdf_renders_per_minute'))->by($request->ip()));
        RateLimiter::for('pdf-create', fn (Request $request) => Limit::perMinute(config('tools.rate_limits.pdf_creates_per_minute'))->by($request->ip()));
        RateLimiter::for('pdf-compress', fn (Request $request) => Limit::perMinute(config('tools.rate_limits.pdf_compressions_per_minute'))->by($request->ip()));
        RateLimiter::for('pdf-ocr', fn (Request $request) => Limit::perMinute(config('tools.rate_limits.pdf_ocr_per_minute'))->by($request->ip()));
        RateLimiter::for('pdf-to-word', fn (Request $request) => Limit::perMinute(config('tools.rate_limits.pdf_to_word_per_minute'))->by($request->ip()));
        RateLimiter::for('word-to-pdf', fn (Request $request) => Limit::perMinute(config('tools.rate_limits.word_to_pdf_per_minute'))->by($request->ip()));
        RateLimiter::for('pdf-page-numbers', fn (Request $request) => Limit::perMinute(config('tools.rate_limits.pdf_page_numbers_per_minute'))->by($request->ip()));
        RateLimiter::for('pdf-watermark', fn (Request $request) => Limit::perMinute(config('tools.rate_limits.pdf_watermark_per_minute'))->by($request->ip()));
        RateLimiter::for('pdf-create-document', fn (Request $request) => Limit::perMinute(config('tools.rate_limits.pdf_document_creates_per_minute'))->by($request->ip()));
        RateLimiter::for('document-renders', fn (Request $request) => Limit::perMinute(config('tools.rate_limits.document_renders_per_minute'))->by($request->ip()));
        RateLimiter::for('ad-clicks', fn (Request $request) => Limit::perMinute((int) config('advertising.click_rate_limit'))->by($request->ip()));
        RateLimiter::for('tool-feedback', fn (Request $request) => Limit::perMinute(10)->by($request->ip()));

        Inertia::handleExceptionsUsing(function (ExceptionResponse $response): ?ExceptionResponse {
            $request = $response->request;

            if (! $request->isMethod('GET') || $request->expectsJson() || $request->is('admin/*', 'api/*')) {
                return null;
            }

            return in_array($response->statusCode(), [403, 404, 500, 503], true)
                ? $response->render('error', ['status' => $response->statusCode()])
                : null;
        });
    }
}
