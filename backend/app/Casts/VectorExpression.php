<?php

namespace App\Casts;

use Illuminate\Database\Query\Expression;

/**
 * The write value of a vector: the SQL MariaDB receives, with the floats
 * kept alongside. Right after a save the model attributes still hold this
 * object, and reading the vector back must not parse the SQL.
 *
 * @extends Expression<float|int|literal-string>
 */
final class VectorExpression extends Expression
{
    /**
     * @param  list<float>  $floats
     */
    public function __construct(private readonly array $floats)
    {
        // VEC_FromText('[f1,f2,...]') is embedded as raw SQL by the query
        // builder: a bound binary string would be mangled by utf8mb4.
        // %F is locale-independent and always uses the dot as separator.
        // The SQL is built at runtime from the floats: phpstan cannot infer
        // a literal-string, although the text only contains safe characters.
        parent::__construct(
            'VEC_FromText(\'['.implode(',', array_map( // @phpstan-ignore argument.type
                fn (float $float): string => sprintf('%F', $float),
                $floats,
            )).']\')'
        );
    }

    /**
     * @return list<float>
     */
    public function floats(): array
    {
        return $this->floats;
    }
}
