<?php

use App\Http\Controllers\AdClickController;
use App\Http\Controllers\Admin\AdSettingsController;
use App\Http\Controllers\Admin\AdvertisementController;
use App\Http\Controllers\Admin\AiVisibilityController;
use App\Http\Controllers\Admin\AnalyticsController;
use App\Http\Controllers\Admin\AuthenticatedSessionController;
use App\Http\Controllers\Admin\ContactMessageController;
use App\Http\Controllers\Admin\ContentController;
use App\Http\Controllers\Admin\OpenGraphController;
use App\Http\Controllers\Admin\OverviewController as AdminOverviewController;
use App\Http\Controllers\Admin\PlanGrantController;
use App\Http\Controllers\Admin\ToolController;
use App\Http\Controllers\Admin\ToolFeedbackController as AdminToolFeedbackController;
use App\Http\Controllers\Admin\UserController as AdminUserController;
use App\Http\Controllers\AdsTxtController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\LlmsTxtController;
use App\Http\Controllers\PublicContentController;
use App\Http\Controllers\PublicPageController;
use App\Http\Controllers\ToolDownloadController;
use App\Http\Controllers\ToolFeedbackController;
use App\Http\Controllers\Tools\Documents\RenderDocumentController;
use App\Http\Controllers\Tools\Pdf\CompressPdfController;
use App\Http\Controllers\Tools\Pdf\CompressPdfInspectionController;
use App\Http\Controllers\Tools\Pdf\CreatePdfController;
use App\Http\Controllers\Tools\Pdf\DeletePagesPdfController;
use App\Http\Controllers\Tools\Pdf\DeletePagesPdfInspectionController;
use App\Http\Controllers\Tools\Pdf\ExtractPagesPdfController;
use App\Http\Controllers\Tools\Pdf\ExtractPagesPdfInspectionController;
use App\Http\Controllers\Tools\Pdf\JpgToPdfController;
use App\Http\Controllers\Tools\Pdf\JpgToPdfInspectionController;
use App\Http\Controllers\Tools\Pdf\MergePdfController;
use App\Http\Controllers\Tools\Pdf\OcrPdfController;
use App\Http\Controllers\Tools\Pdf\OcrPdfInspectionController;
use App\Http\Controllers\Tools\Pdf\PageNumbersPdfController;
use App\Http\Controllers\Tools\Pdf\PageNumbersPdfInspectionController;
use App\Http\Controllers\Tools\Pdf\PdfToJpgController;
use App\Http\Controllers\Tools\Pdf\PdfToJpgInspectionController;
use App\Http\Controllers\Tools\Pdf\PdfToWordController;
use App\Http\Controllers\Tools\Pdf\PdfToWordInspectionController;
use App\Http\Controllers\Tools\Pdf\ProtectPdfController;
use App\Http\Controllers\Tools\Pdf\ProtectPdfInspectionController;
use App\Http\Controllers\Tools\Pdf\RotatePdfController;
use App\Http\Controllers\Tools\Pdf\RotatePdfInspectionController;
use App\Http\Controllers\Tools\Pdf\SplitPdfController;
use App\Http\Controllers\Tools\Pdf\SplitPdfInspectionController;
use App\Http\Controllers\Tools\Pdf\UnlockPdfController;
use App\Http\Controllers\Tools\Pdf\UnlockPdfInspectionController;
use App\Http\Controllers\Tools\Pdf\WatermarkPdfController;
use App\Http\Controllers\Tools\Pdf\WatermarkPdfInspectionController;
use App\Http\Controllers\Tools\Pdf\WordToPdfController;
use App\Http\Controllers\Tools\Pdf\WordToPdfInspectionController;
use Illuminate\Support\Facades\Route;

Route::prefix('admin')->name('admin.')->group(function (): void {
    Route::middleware('admin.cache')->group(function (): void {
        Route::get('/login', [AuthenticatedSessionController::class, 'create'])->name('login');
        Route::post('/login', [AuthenticatedSessionController::class, 'store'])
            ->middleware(['throttle:admin-login', 'throttle:admin-login-ip'])
            ->name('login.store');
    });

    Route::middleware(['auth', 'admin', 'admin.cache'])->group(function (): void {
        Route::get('/', AdminOverviewController::class)->name('overview');
        Route::get('/analytics', AnalyticsController::class)->name('analytics');
        Route::get('/ai-visibility', [AiVisibilityController::class, 'index'])->name('ai-visibility.index');
        Route::post('/ai-visibility', [AiVisibilityController::class, 'store'])->name('ai-visibility.store');
        Route::delete('/ai-visibility/{check}', [AiVisibilityController::class, 'destroy'])->whereNumber('check')->name('ai-visibility.destroy');
        Route::get('/users', [AdminUserController::class, 'index'])->name('users.index');
        Route::get('/users/{user}', [AdminUserController::class, 'show'])->name('users.show');
        Route::post('/users/{user}/plan-grants', [PlanGrantController::class, 'store'])
            ->middleware('throttle:admin-plan-mutations')
            ->name('users.plan-grants.store');
        Route::post('/users/{user}/plan-grants/{planGrant}/revoke', [PlanGrantController::class, 'revoke'])
            ->scopeBindings()
            ->middleware('throttle:admin-plan-mutations')
            ->name('users.plan-grants.revoke');
        Route::get('/content/articles', [ContentController::class, 'articles'])->name('content.articles');
        Route::get('/content/articles/create', [ContentController::class, 'createArticle'])->name('content.articles.create');
        Route::get('/content/articles/{article}/edit', [ContentController::class, 'editArticle'])->name('content.articles.edit');
        Route::get('/content/articles/{article}/preview', [ContentController::class, 'previewArticle'])->name('content.articles.preview');
        Route::get('/content/pages', [ContentController::class, 'pages'])->name('content.pages');
        Route::get('/content/pages/create', [ContentController::class, 'createPage'])->name('content.pages.create');
        Route::get('/content/pages/{page}/edit', [ContentController::class, 'editPage'])->name('content.pages.edit');
        Route::get('/content/pages/{page}/preview', [ContentController::class, 'previewPage'])->name('content.pages.preview');
        Route::get('/content/categories', [ContentController::class, 'categories'])->name('content.categories');
        Route::get('/content/categories/create', [ContentController::class, 'createCategory'])->name('content.categories.create');
        Route::get('/content/categories/{category}/edit', [ContentController::class, 'editCategory'])->name('content.categories.edit');
        Route::post('/content/articles', [ContentController::class, 'storeArticle'])->name('content.articles.store');
        Route::put('/content/articles/{article}', [ContentController::class, 'updateArticle'])->name('content.articles.update');
        Route::post('/content/articles/{article}/{action}', [ContentController::class, 'actionArticle'])->name('content.articles.action');
        Route::post('/content/pages', [ContentController::class, 'storePage'])->name('content.pages.store');
        Route::put('/content/pages/{page}', [ContentController::class, 'updatePage'])->name('content.pages.update');
        Route::post('/content/pages/{page}/{action}', [ContentController::class, 'actionPage'])->name('content.pages.action');
        Route::post('/content/categories', [ContentController::class, 'storeCategory'])->name('content.categories.store');
        Route::put('/content/categories/{category}', [ContentController::class, 'updateCategory'])->name('content.categories.update');
        Route::get('/ads', [AdvertisementController::class, 'index'])->name('ads.index');
        Route::get('/ads/create', [AdvertisementController::class, 'create'])->name('ads.create');
        Route::post('/ads', [AdvertisementController::class, 'store'])->name('ads.store');
        Route::get('/ads/settings', [AdSettingsController::class, 'edit'])->name('ads.settings.edit');
        Route::put('/ads/settings', [AdSettingsController::class, 'update'])->name('ads.settings.update');
        Route::get('/tools', [ToolController::class, 'index'])->name('tools.index');
        Route::get('/tools/{tool}/edit', [ToolController::class, 'edit'])->where('tool', '[a-z0-9-]+')->name('tools.edit');
        Route::put('/tools/{tool}', [ToolController::class, 'update'])->where('tool', '[a-z0-9-]+')->name('tools.update');
        Route::get('/opengraph', [OpenGraphController::class, 'edit'])->name('opengraph.edit');
        Route::put('/opengraph', [OpenGraphController::class, 'updateHomepage'])->name('opengraph.update');
        Route::get('/ads/{ad}/edit', [AdvertisementController::class, 'edit'])->name('ads.edit');
        Route::put('/ads/{ad}', [AdvertisementController::class, 'update'])->name('ads.update');
        Route::post('/ads/{ad}/toggle', [AdvertisementController::class, 'toggle'])->name('ads.toggle');
        Route::delete('/ads/{ad}', [AdvertisementController::class, 'destroy'])->name('ads.destroy');
        Route::get('/messages', [ContactMessageController::class, 'index'])->name('messages.index');
        Route::get('/messages/{message}', [ContactMessageController::class, 'show'])->whereNumber('message')->name('messages.show');
        Route::post('/messages/{message}/read', [ContactMessageController::class, 'markRead'])->whereNumber('message')->name('messages.read');
        Route::post('/messages/{message}/unread', [ContactMessageController::class, 'markUnread'])->whereNumber('message')->name('messages.unread');
        Route::post('/messages/{message}/replied', [ContactMessageController::class, 'markReplied'])->whereNumber('message')->name('messages.replied');
        Route::post('/messages/{message}/archive', [ContactMessageController::class, 'archive'])->whereNumber('message')->name('messages.archive');
        Route::delete('/messages/{message}', [ContactMessageController::class, 'destroy'])->whereNumber('message')->name('messages.destroy');
        Route::get('/feedback', [AdminToolFeedbackController::class, 'index'])->name('feedback.index');
        Route::delete('/feedback/{feedback}', [AdminToolFeedbackController::class, 'destroy'])->whereNumber('feedback')->name('feedback.destroy');
        Route::post('/logout', [AuthenticatedSessionController::class, 'destroy'])->name('logout');
        Route::fallback(fn () => abort(404))->name('fallback');
    });
});

Route::get('/', [PublicPageController::class, 'home'])->name('home');
Route::get('/workspace', [PublicPageController::class, 'workspace'])->name('workspace.index');
Route::get('/workspace/{slug}', [PublicPageController::class, 'workspaceTool'])->where('slug', '[a-z0-9-]+')->name('workspace.tool');
Route::get('/contact', [ContactController::class, 'show'])->name('contact');
Route::post('/contact', [ContactController::class, 'store'])->name('contact.store');
Route::post('/tool-feedback', [ToolFeedbackController::class, 'store'])->middleware('throttle:tool-feedback')->name('tool-feedback.store');
Route::post('/pdf/merge', MergePdfController::class)->middleware('throttle:tools')->name('pdf.merge.store');
Route::post('/pdf/compress/inspect', CompressPdfInspectionController::class)->middleware('throttle:tools')->name('pdf.compress.inspect');
Route::post('/pdf/compress/process', CompressPdfController::class)->middleware('throttle:pdf-compress')->name('pdf.compress.process');
Route::post('/pdf/ocr/inspect', OcrPdfInspectionController::class)->middleware('throttle:tools')->name('pdf.ocr.inspect');
Route::post('/pdf/ocr/process', OcrPdfController::class)->middleware('throttle:pdf-ocr')->name('pdf.ocr.process');
Route::post('/pdf/to-word/inspect', PdfToWordInspectionController::class)->middleware('throttle:tools')->name('pdf.to-word.inspect');
Route::post('/pdf/to-word/process', PdfToWordController::class)->middleware('throttle:pdf-to-word')->name('pdf.to-word.process');
Route::post('/pdf/page-numbers/inspect', PageNumbersPdfInspectionController::class)->middleware('throttle:tools')->name('pdf.page-numbers.inspect');
Route::post('/pdf/page-numbers/process', PageNumbersPdfController::class)->middleware('throttle:pdf-page-numbers')->name('pdf.page-numbers.process');
Route::post('/pdf/watermark/inspect', WatermarkPdfInspectionController::class)->middleware('throttle:tools')->name('pdf.watermark.inspect');
Route::post('/pdf/watermark/process', WatermarkPdfController::class)->middleware('throttle:pdf-watermark')->name('pdf.watermark.process');
Route::post('/pdf/create', CreatePdfController::class)->middleware('throttle:pdf-create-document')->name('pdf.create.store');
Route::post('/documents/render', RenderDocumentController::class)->middleware('throttle:document-renders')->name('documents.render');
Route::post('/pdf/from-word/inspect', WordToPdfInspectionController::class)->middleware('throttle:tools')->name('pdf.from-word.inspect');
Route::post('/pdf/from-word/process', WordToPdfController::class)->middleware('throttle:word-to-pdf')->name('pdf.from-word.process');
Route::post('/pdf/from-jpg/inspect', JpgToPdfInspectionController::class)->middleware('throttle:tools')->name('pdf.from-jpg.inspect');
Route::post('/pdf/from-jpg/process', JpgToPdfController::class)->middleware('throttle:pdf-create')->name('pdf.from-jpg.process');
Route::post('/pdf/split/inspect', SplitPdfInspectionController::class)->middleware('throttle:tools')->name('pdf.split.inspect');
Route::post('/pdf/split/process', SplitPdfController::class)->middleware('throttle:tools')->name('pdf.split.process');
Route::post('/pdf/rotate/inspect', RotatePdfInspectionController::class)->middleware('throttle:tools')->name('pdf.rotate.inspect');
Route::post('/pdf/rotate/process', RotatePdfController::class)->middleware('throttle:tools')->name('pdf.rotate.process');
Route::post('/pdf/delete-pages/inspect', DeletePagesPdfInspectionController::class)->middleware('throttle:tools')->name('pdf.delete-pages.inspect');
Route::post('/pdf/delete-pages/process', DeletePagesPdfController::class)->middleware('throttle:tools')->name('pdf.delete-pages.process');
Route::post('/pdf/extract-pages/inspect', ExtractPagesPdfInspectionController::class)->middleware('throttle:tools')->name('pdf.extract-pages.inspect');
Route::post('/pdf/extract-pages/process', ExtractPagesPdfController::class)->middleware('throttle:tools')->name('pdf.extract-pages.process');
Route::post('/pdf/protect/inspect', ProtectPdfInspectionController::class)->middleware('throttle:tools')->name('pdf.protect.inspect');
Route::post('/pdf/protect/process', ProtectPdfController::class)->middleware('throttle:tools')->name('pdf.protect.process');
Route::post('/pdf/unlock/inspect', UnlockPdfInspectionController::class)->middleware('throttle:tools')->name('pdf.unlock.inspect');
Route::post('/pdf/unlock/process', UnlockPdfController::class)->middleware('throttle:tools')->name('pdf.unlock.process');
Route::post('/pdf/to-jpg/inspect', PdfToJpgInspectionController::class)->middleware('throttle:tools')->name('pdf.to-jpg.inspect');
Route::post('/pdf/to-jpg/process', PdfToJpgController::class)->middleware('throttle:pdf-render')->name('pdf.to-jpg.process');
Route::get('/pdf', fn () => redirect()->to('/workspace', 301));
Route::get('/pdf/{slug}', fn (string $slug) => redirect()->to('/workspace/'.$slug, 301))->where('slug', '[a-z0-9-]+');
Route::get('/documents', fn () => redirect()->to('/workspace', 301));
Route::get('/documents/{slug}', fn (string $slug) => redirect()->to('/workspace/'.$slug, 301))->where('slug', '[a-z0-9-]+');
Route::get('/blog', [PublicContentController::class, 'blog'])->name('blog.index');
Route::get('/blog/categories/{slug}', [PublicContentController::class, 'category'])->name('blog.category');
Route::get('/blog/{slug}', [PublicContentController::class, 'article'])->name('blog.show');
Route::get('/about', [PublicContentController::class, 'about'])->name('about');

$permanentRedirect = fn (string $destination) => fn () => redirect()->to($destination, 301);

Route::get('/pages', $permanentRedirect('/'));
Route::get('/pages/about', $permanentRedirect('/about'));
Route::get('/pages/{slug}', [PublicContentController::class, 'page'])->name('pages.show');
Route::get('/sitemap.xml', [PublicPageController::class, 'sitemap'])->name('sitemap');
Route::get('/llms.txt', LlmsTxtController::class)->name('llms');
Route::get('/robots.txt', [PublicPageController::class, 'robots'])->name('robots');
Route::get('/ads.txt', AdsTxtController::class)->name('ads.txt');
Route::get('/ads/{ad}/click', AdClickController::class)
    ->whereNumber('ad')
    ->middleware('throttle:ad-clicks')
    ->name('ads.click');
Route::get('/tools/download/{operation}/{token}', ToolDownloadController::class)
    ->whereUuid('operation')
    ->where('token', '[A-Za-z0-9]{64}')
    ->middleware('throttle:tool-download')
    ->name('tools.download');
Route::get('/tools/download/{operation}/{token}/{output}', ToolDownloadController::class)
    ->whereUuid('operation')
    ->where('token', '[A-Za-z0-9]{64}')
    ->where('output', '(?:all|result-[1-9][0-9]*)')
    ->middleware('throttle:tool-download')
    ->name('tools.download.output');

Route::get('/pricing', $permanentRedirect('/'));
Route::get('/signup', $permanentRedirect('/'));
Route::get('/login', $permanentRedirect('/'));
Route::get('/register', $permanentRedirect('/'));
Route::get('/forgot-password', $permanentRedirect('/'));
Route::get('/reset-password/{path?}', $permanentRedirect('/'))->where('path', '.*');
Route::get('/verify-email/{path?}', $permanentRedirect('/'))->where('path', '.*');
Route::get('/account/{path?}', $permanentRedirect('/'))->where('path', '.*');
Route::get('/dashboard/{path?}', $permanentRedirect('/'))->where('path', '.*');
Route::get('/image/{path?}', $permanentRedirect('/workspace'))->where('path', '.*');
Route::get('/text/{path?}', $permanentRedirect('/workspace'))->where('path', '.*');
Route::get('/developer/{path?}', $permanentRedirect('/workspace'))->where('path', '.*');
Route::get('/generators/{path?}', $permanentRedirect('/workspace'))->where('path', '.*');
