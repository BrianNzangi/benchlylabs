<?php

return [
    'max_upload_size_mb' => (int) env('TOOLS_MAX_UPLOAD_SIZE_MB', 50),
    'max_operation_size_mb' => (int) env('TOOLS_MAX_OPERATION_SIZE_MB', 100),
    'max_files_per_operation' => (int) env('TOOLS_MAX_FILES', 20),
    'temporary_file_ttl_minutes' => (int) env('TOOLS_TEMPORARY_FILE_TTL', 60),
    'rate_limits' => [
        'operations_per_minute' => (int) env('TOOLS_RATE_LIMIT', 30),
        'downloads_per_minute' => (int) env('TOOL_DOWNLOAD_RATE_LIMIT', 60),
        'pdf_renders_per_minute' => (int) env('PDF_RENDER_RATE_LIMIT', 5),
        'pdf_creates_per_minute' => (int) env('JPG_TO_PDF_RATE_LIMIT', 10),
        'pdf_compressions_per_minute' => (int) env('PDF_COMPRESS_RATE_LIMIT', 5),
        'pdf_ocr_per_minute' => (int) env('PDF_OCR_RATE_LIMIT', 2),
        'pdf_to_word_per_minute' => (int) env('PDF_TO_WORD_RATE_LIMIT', 2),
        'word_to_pdf_per_minute' => (int) env('WORD_TO_PDF_RATE_LIMIT', 2),
        'pdf_page_numbers_per_minute' => (int) env('PDF_PAGE_NUMBERS_RATE_LIMIT', 5),
        'pdf_watermark_per_minute' => (int) env('PDF_WATERMARK_RATE_LIMIT', 5),
        'pdf_document_creates_per_minute' => (int) env('PDF_CREATE_RATE_LIMIT', 5),
        'document_renders_per_minute' => (int) env('DOCUMENT_RENDER_RATE_LIMIT', 5),
    ],
];
