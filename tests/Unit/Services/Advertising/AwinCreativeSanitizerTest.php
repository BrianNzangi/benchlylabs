<?php

use App\Services\Advertising\AwinCreativeSanitizer;
use Illuminate\Validation\ValidationException;

beforeEach(fn () => $this->sanitizer = new AwinCreativeSanitizer);

it('keeps only allowlisted link and image markup from an awin snippet', function () {
    $snippet = <<<'HTML'
<!-- START ADVERTISER: Piscifun from awin.com -->
<a rel="sponsored" href="https://www.awin1.com/cread.php?s=4991274&amp;v=895098" onclick="alert(1)">
  <img src="https://www.awin1.com/cshow.php?s=4991274&amp;v=895098" border="0" width="728" height="90" onerror="alert(1)" style="color:red">
</a>
<script>alert(1)</script>
<iframe src="https://evil.example/"></iframe>
<!-- END ADVERTISER -->
HTML;

    $result = $this->sanitizer->sanitize($snippet);

    expect($result['target_url'])->toBe('https://www.awin1.com/cread.php?s=4991274&v=895098')
        ->and($result['image_url'])->toBe('https://www.awin1.com/cshow.php?s=4991274&v=895098')
        ->and($result['html'])->toContain('rel="sponsored nofollow noopener"', 'target="_blank"', '<img', 'alt=""', 'border="0"', 'width="728"', 'height="90"')
        ->not->toContain('alt=" border')
        ->not->toContain('onclick', 'onerror', 'style=', '<script', '<iframe', '<!--', 'evil.example');
});

it('rewrites the rendered link to the tracked click route', function () {
    $result = $this->sanitizer->sanitize('<a href="https://www.awin1.com/cread.php?s=1"><img src="https://www.awin1.com/cshow.php?s=1"></a>');

    $rendered = $this->sanitizer->sanitizeForRender($result['html'], '/ads/42/click');

    expect($rendered)
        ->toContain('href="/ads/42/click"', 'rel="sponsored nofollow noopener"', 'target="_blank"')
        ->not->toContain('cread.php');
});

it('rejects unsafe or incomplete creatives', function (string $snippet) {
    $this->sanitizer->sanitize($snippet);
})->with([
    'empty snippet' => [''],
    'no link' => ['<div>advert</div>'],
    'no image' => ['<a href="https://www.awin1.com/cread.php?s=1">Advert</a>'],
    'insecure link' => ['<a href="http://www.awin1.com/cread.php?s=1"><img src="https://www.awin1.com/cshow.php?s=1"></a>'],
    'insecure image' => ['<a href="https://www.awin1.com/cread.php?s=1"><img src="http://www.awin1.com/cshow.php?s=1"></a>'],
    'disallowed link host' => ['<a href="https://evil.example/x"><img src="https://www.awin1.com/cshow.php?s=1"></a>'],
    'disallowed image host' => ['<a href="https://www.awin1.com/cread.php?s=1"><img src="https://evil.example/x.png"></a>'],
    'javascript link' => ['<a href="javascript:alert(1)"><img src="https://www.awin1.com/cshow.php?s=1"></a>'],
])->throws(ValidationException::class);

it('rejects oversized snippets', function () {
    $this->sanitizer->sanitize(str_repeat('<span>padding</span>', 1500));
})->throws(ValidationException::class);

it('returns null when stored markup cannot be safely rendered', function () {
    expect($this->sanitizer->sanitizeForRender('<a href="https://evil.example"><img src="https://evil.example/x.png"></a>', '/ads/1/click'))->toBeNull();
});
