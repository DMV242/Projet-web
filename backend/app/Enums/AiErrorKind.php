<?php

namespace App\Enums;

/**
 * Why an AI call failed. Stored for statistics, never shown to the end user.
 */
enum AiErrorKind: string
{
    case QuotaExceeded = 'quota_exceeded';
    case Timeout = 'timeout';
    case ProviderUnavailable = 'provider_unavailable';
    case NetworkError = 'network_error';
    case InvalidResponse = 'invalid_response';
}
