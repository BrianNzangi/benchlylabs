<?php

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

uses(TestCase::class)->in('Feature', 'Unit');
uses(RefreshDatabase::class)->in(
    'Feature/Entitlements',
    'Feature/Dashboard',
    'Feature/Admin/CmsTest.php',
    'Feature/Admin/ContentEditorTest.php',
    'Feature/Admin/SubscriptionRemovalTest.php',
    'Feature/Auth/AuthenticationTest.php',
    'Feature/Base64Test.php',
    'Feature/CaseConverterTest.php',
    'Feature/ConvertImageTest.php',
    'Feature/CropImageTest.php',
    'Feature/FoundationConfigurationTest.php',
    'Feature/Mail/PlunkTransportTest.php',
    'Feature/JsonFormatterTest.php',
    'Feature/JsonValidatorTest.php',
    'Feature/PasswordGeneratorTest.php',
    'Feature/QrCodeGeneratorTest.php',
    'Feature/RemoveDuplicateLinesTest.php',
    'Feature/ResizeImageTest.php',
    'Feature/TextDiffTest.php',
    'Feature/UnixTimestampTest.php',
    'Feature/UuidGeneratorTest.php',
    'Feature/WordCounterTest.php',
);
