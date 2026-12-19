<?php

namespace App\Enums;

/**
 * Who wrote a message of a conversation.
 */
enum MessageRole: string
{
    case User = 'user';
    case Assistant = 'assistant';
}
