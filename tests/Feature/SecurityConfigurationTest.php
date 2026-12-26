<?php

it('denies dotfiles under public uploads in the production web server', function () {
    $config = file_get_contents(base_path('docker/nginx/default.conf'));

    expect($config)
        ->toContain('location /uploads/')
        ->toContain('location ~ /\.(?!well-known).*')
        ->not->toContain('location ^~ /uploads/');
});

it('keeps local secrets and source control out of the production image', function () {
    $ignore = file_get_contents(base_path('.dockerignore'));

    expect($ignore)
        ->toContain('.env')
        ->toContain('.git');
});

it('disables debug mode and enforces CSP in the production compose file', function () {
    $compose = file_get_contents(base_path('docker-compose.production.yml'));

    expect($compose)
        ->toContain('APP_DEBUG: "false"')
        ->toContain('SECURITY_CSP_REPORT_ONLY: "false"')
        ->toContain('SESSION_SECURE_COOKIE: "true"');
});
