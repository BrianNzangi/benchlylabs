<?php

use App\Services\Content\ContentRenderer;

it('renders gfm tables and paragraph alignment classes', function () {
    $html = app(ContentRenderer::class)->render(
        "| Left | Center | Right |\n| :--- | :---: | ---: |\n| a | b | c |\n\n{.align-center}\nCentered paragraph\n\n{.align-justify}\n## Justified heading",
    );

    expect($html)
        ->toContain('<table>', '<th align="left">Left</th>', '<th align="center">Center</th>', '<td align="right">c</td>')
        ->toContain('<p class="align-center">Centered paragraph</p>')
        ->toContain('<h2 class="align-justify">Justified heading</h2>');
});

it('only allows id and class block attributes', function () {
    $html = app(ContentRenderer::class)->render(
        "{.align-center style=color:red onclick=alert(1)}\nHello\n\n<script>alert(1)</script>",
    );

    expect($html)
        ->toContain('<p class="align-center">Hello</p>')
        ->not->toContain('style=', 'onclick=', '<script');
});
