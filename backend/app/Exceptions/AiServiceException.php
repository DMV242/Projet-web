<?php

declare(strict_types=1);

namespace App\Exceptions;

use RuntimeException;

class AiServiceException extends RuntimeException
{
    private const HTTP_PAYMENT_REQUIRED = 402;

    private const HTTP_TOO_MANY_REQUESTS = 429;

    public const STATUS_QUOTA_EXCEEDED = 'quota_exceeded';

    public const STATUS_TIMEOUT = 'timeout';

    public const STATUS_INVALID_RESPONSE = 'invalid_response';

    public function __construct(
        public readonly string $status,
        string $message,
        int $code = 0,
        ?\Throwable $previous = null
    ) {
        parent::__construct($message, $code, $previous);
    }

    public static function fromStatus(string $status, string $message): self
    {
        return new self($status, "[{$status}] {$message}");
    }

    public static function fromHttpStatus(int $status): self
    {
        if ($status === self::HTTP_TOO_MANY_REQUESTS || $status === self::HTTP_PAYMENT_REQUIRED) {
            return self::fromStatus(
                self::STATUS_QUOTA_EXCEEDED,
                'HTTP '.$status.' Quota ou crédits fournisseur épuisés.'
            );
        }

        return self::fromStatus(self::STATUS_INVALID_RESPONSE, 'HTTP '.$status.'.');
    }

    public function getStatus(): string
    {
        return $this->status;
    }
}
