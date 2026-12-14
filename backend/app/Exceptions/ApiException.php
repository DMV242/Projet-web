<?php

namespace App\Exceptions;

use App\Enums\ErrorCode;
use Illuminate\Contracts\Debug\ShouldntReport;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;
use RuntimeException;

/**
 * Expected refusal, sent to the frontend with a code it can recognize.
 */
class ApiException extends RuntimeException implements ShouldntReport
{
    /**
     * @param  array<string, int>  $extra
     */
    public function __construct(
        public readonly ErrorCode $errorCode,
        string $message,
        public readonly int $status,
        public readonly array $extra = [],
    ) {
        parent::__construct($message);
    }

    public static function accountDisabled(): self
    {
        return new self(ErrorCode::AccountDisabled, 'Ce compte est désactivé.', Response::HTTP_FORBIDDEN);
    }

    public static function tooManyAttempts(int $retryAfter): self
    {
        return new self(
            ErrorCode::TooManyAttempts,
            'Trop de tentatives. Réessayez plus tard.',
            Response::HTTP_TOO_MANY_REQUESTS,
            ['retry_after' => $retryAfter],
        );
    }

    public function render(): JsonResponse
    {
        return new JsonResponse(
            ['message' => $this->getMessage(), 'code' => $this->errorCode->value, ...$this->extra],
            $this->status,
        );
    }
}
