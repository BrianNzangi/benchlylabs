<?php

it('loads the adsense library from the document head', function () {
    $this->get('/')
        ->assertOk()
        ->assertSee('src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7762839935165975"', false)
        ->assertSee('crossorigin="anonymous"', false)
        ->assertSee('data-benchly-adsense="true"', false);
});
