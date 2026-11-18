<?php

return [
    'docx' => [
        'max_archive_entries' => (int) env('DOCX_MAX_ARCHIVE_ENTRIES', 500),
        'max_expanded_size_mb' => (int) env('DOCX_MAX_EXPANDED_SIZE_MB', 250),
        'max_compression_ratio' => (int) env('DOCX_MAX_COMPRESSION_RATIO', 200),
        'max_xml_size_mb' => (int) env('DOCX_MAX_XML_SIZE_MB', 20),
        'max_media_files' => (int) env('DOCX_MAX_MEDIA_FILES', 100),
        'max_media_file_size_mb' => (int) env('DOCX_MAX_MEDIA_FILE_SIZE_MB', 25),
        'max_media_total_size_mb' => (int) env('DOCX_MAX_MEDIA_TOTAL_SIZE_MB', 100),
        'max_media_dimension' => (int) env('DOCX_MAX_MEDIA_DIMENSION', 20000),
        'max_media_pixels' => (int) env('DOCX_MAX_MEDIA_PIXELS', 100000000),
    ],
    'word_to_pdf' => [
        'binary' => env('LIBREOFFICE_BINARY', 'soffice'),
        'timeout_seconds' => (int) env('WORD_TO_PDF_TIMEOUT', 90),
        'max_output_size_mb' => (int) env('WORD_TO_PDF_MAX_OUTPUT_SIZE_MB', 100),
        'min_output_characters' => (int) env('WORD_TO_PDF_MIN_OUTPUT_CHARACTERS', 10),
    ],
];
