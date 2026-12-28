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
        'max_files' => (int) env('WORD_TO_PDF_MAX_FILES', 5),
        'max_file_size_mb' => (int) env('WORD_TO_PDF_MAX_FILE_SIZE_MB', 20),
        'max_total_size_mb' => (int) env('WORD_TO_PDF_MAX_TOTAL_SIZE_MB', 50),
        'max_output_size_mb' => (int) env('WORD_TO_PDF_MAX_OUTPUT_SIZE_MB', 100),
        'min_output_characters' => (int) env('WORD_TO_PDF_MIN_OUTPUT_CHARACTERS', 10),
    ],
    'docx_to_doc' => [
        'binary' => env('LIBREOFFICE_BINARY', 'soffice'),
        'timeout_seconds' => (int) env('DOCX_TO_DOC_TIMEOUT', 90),
        'max_output_size_mb' => (int) env('DOCX_TO_DOC_MAX_OUTPUT_SIZE_MB', 100),
    ],

    /*
    |--------------------------------------------------------------------------
    | Business document generation (invoices, receipts, quotations)
    |--------------------------------------------------------------------------
    |
    | Documents are calculated in PHP, rendered synchronously by a dedicated
    | Python/pikepdf renderer, and downloaded through the existing private
    | temporary-operation and tokenised download infrastructure.
    |
    */
    'generation' => [
        'python' => env('DOCUMENT_PYTHON', env('PDF_CREATE_PYTHON', env('PDF_PAGE_NUMBERS_PYTHON', ''))),
        'timeout_seconds' => (int) env('DOCUMENT_RENDER_TIMEOUT', 60),
        'max_pages' => (int) env('DOCUMENT_MAX_PAGES', 20),
        'max_line_items' => (int) env('DOCUMENT_MAX_LINE_ITEMS', 100),
        'max_charges' => (int) env('DOCUMENT_MAX_CHARGES', 10),
        'max_payload_bytes' => (int) env('DOCUMENT_MAX_PAYLOAD_BYTES', 262144),
        'max_output_size_mb' => (int) env('DOCUMENT_MAX_OUTPUT_SIZE_MB', 100),
        'max_name_length' => (int) env('DOCUMENT_MAX_NAME_LENGTH', 120),
        'max_number_length' => (int) env('DOCUMENT_MAX_NUMBER_LENGTH', 60),
        'max_description_length' => (int) env('DOCUMENT_MAX_DESCRIPTION_LENGTH', 1000),
        'max_text_length' => (int) env('DOCUMENT_MAX_TEXT_LENGTH', 5000),
        'max_address_lines' => (int) env('DOCUMENT_MAX_ADDRESS_LINES', 5),
        'max_party_line_length' => (int) env('DOCUMENT_MAX_PARTY_LINE_LENGTH', 120),
        'max_unit_length' => (int) env('DOCUMENT_MAX_UNIT_LENGTH', 20),
        'max_logo_size_mb' => (int) env('DOCUMENT_MAX_LOGO_SIZE_MB', 4),
        'max_logo_width' => (int) env('DOCUMENT_MAX_LOGO_WIDTH', 4000),
        'max_logo_height' => (int) env('DOCUMENT_MAX_LOGO_HEIGHT', 4000),
        'max_logo_pixels' => (int) env('DOCUMENT_MAX_LOGO_PIXELS', 16000000),
        'logo_max_width_points' => (float) env('DOCUMENT_LOGO_MAX_WIDTH_POINTS', 150),
        'logo_max_height_points' => (float) env('DOCUMENT_LOGO_MAX_HEIGHT_POINTS', 54),
        'paper_sizes' => [
            'a4' => ['label' => 'A4', 'width' => 595.276, 'height' => 841.89],
            'letter' => ['label' => 'US Letter', 'width' => 612.0, 'height' => 792.0],
        ],
        'accent_colors' => [
            '#0f172a', '#1f2937', '#2563eb', '#4338ca',
            '#1e3a8a', '#0f766e', '#b91c1c', '#7c3aed',
        ],
        'font' => [
            'regular' => resource_path('fonts/DejaVuSans.ttf'),
            'bold' => resource_path('fonts/DejaVuSans-Bold.ttf'),
            'name' => 'DejaVuSans',
        ],
        'fonts' => [
            'inter' => [
                'label' => 'Inter',
                'regular' => public_path('fonts/google/inter/Inter-Regular.ttf'),
                'bold' => public_path('fonts/google/inter/Inter-Bold.ttf'),
            ],
            'lora' => [
                'label' => 'Lora',
                'regular' => public_path('fonts/google/lora/Lora-Regular.ttf'),
                'bold' => public_path('fonts/google/lora/Lora-Bold.ttf'),
            ],
            'jetbrains-mono' => [
                'label' => 'JetBrains Mono',
                'regular' => public_path('fonts/google/jetbrains-mono/JetBrainsMono-Regular.ttf'),
                'bold' => public_path('fonts/google/jetbrains-mono/JetBrainsMono-Bold.ttf'),
            ],
            'dejavu' => [
                'label' => 'DejaVu Sans',
                'regular' => resource_path('fonts/DejaVuSans.ttf'),
                'bold' => resource_path('fonts/DejaVuSans-Bold.ttf'),
            ],
        ],
    ],
];
