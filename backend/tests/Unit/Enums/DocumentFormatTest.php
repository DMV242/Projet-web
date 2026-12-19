<?php

namespace Tests\Unit\Enums;

use App\Enums\DocumentFormat;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

class DocumentFormatTest extends TestCase
{
    public function test_extensions_cover_txt_pdf_and_docx_only(): void
    {
        $this->assertSame(['txt', 'pdf', 'docx'], array_map(
            fn (DocumentFormat $format) => $format->value,
            DocumentFormat::cases(),
        ));
        $this->assertSame(['.txt', '.pdf', '.docx'], DocumentFormat::extensions());
    }

    /**
     * @return array<string, array{string, DocumentFormat|null}>
     */
    public static function extensions(): array
    {
        return [
            'txt' => ['txt', DocumentFormat::Txt],
            'dot pdf' => ['.pdf', DocumentFormat::Pdf],
            'uppercase' => ['DOCX', null],
            'exe' => ['exe', null],
            'pdf disguised' => ['pdf.exe', null],
        ];
    }

    #[DataProvider('extensions')]
    public function test_from_extension(string $extension, ?DocumentFormat $expected): void
    {
        $this->assertSame($expected, DocumentFormat::fromExtension($extension));
    }
}
