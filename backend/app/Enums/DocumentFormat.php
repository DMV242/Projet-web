<?php

namespace App\Enums;

/**
 * Formats accepted at upload. Each one has its text extractor.
 */
enum DocumentFormat: string
{
    case Txt = 'txt';
    case Pdf = 'pdf';
    case Docx = 'docx';

    /**
     * Extension of the format, as written in the stored file name.
     */
    public function extension(): string
    {
        return $this->value;
    }

    /**
     * @param  string  $extension  Lower-case, with the dot.
     */
    public static function fromExtension(string $extension): ?self
    {
        return match (ltrim($extension, '.')) {
            'txt' => self::Txt,
            'pdf' => self::Pdf,
            'docx' => self::Docx,
            default => null,
        };
    }

    /**
     * @return list<string>
     */
    public static function extensions(): array
    {
        return array_map(fn (self $format) => '.'.$format->extension(), self::cases());
    }
}
