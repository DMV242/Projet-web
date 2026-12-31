<?php

namespace App\Enums;

/**
 * What an AI call was for. Kept as a string: new purposes appear with the features.
 */
enum AiCallPurpose: string
{
    case ChatAnswer = 'chat.answer';
    case EmbedQuestion = 'chat.embed_question';
    case EmbedChunks = 'document.embed_chunks';
}
