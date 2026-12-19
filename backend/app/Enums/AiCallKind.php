<?php

namespace App\Enums;

/**
 * The kind of model behind an AI call: two separate price grids.
 */
enum AiCallKind: string
{
    case Generation = 'generation';
    case Embedding = 'embedding';
}
