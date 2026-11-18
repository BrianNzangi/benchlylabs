<?php

namespace App\Services\Pdf;

final readonly class PdfPageNumberResult
{
    /** @param list<array{page:int,text:string,visible_x:float,visible_y:float,visible_width:float,visible_height:float,text_width:float,rotation:int}> $placements */
    public function __construct(
        public int $durationMilliseconds,
        public int $pageCount,
        public int $numberedPageCount,
        public array $placements,
    ) {}
}
