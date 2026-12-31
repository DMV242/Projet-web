<?php

namespace Tests\Unit\Casts;

use App\Casts\Vector;
use App\Casts\VectorExpression;
use Illuminate\Database\Connection;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Query\Grammars\Grammar;
use InvalidArgumentException;
use PHPUnit\Framework\TestCase;
use RuntimeException;

class VectorTest extends TestCase
{
    private Vector $cast;

    private VectorModel $model;

    protected function setUp(): void
    {
        $this->cast = new Vector(4);
        $this->model = new VectorModel;
    }

    public function test_set_packs_the_floats_into_a_vec_fromtext_expression(): void
    {
        $stored = $this->cast->set($this->model, 'embedding', [0.5, -1.25, 0.0, 3.75], []);

        $this->assertInstanceOf(VectorExpression::class, $stored);
        // The SQL MariaDB receives: raw VEC_FromText, not a bound binary string.
        $this->assertSame(
            "VEC_FromText('[0.500000,-1.250000,0.000000,3.750000]')",
            $stored->getValue($this->grammar()),
        );
    }

    /**
     * A grammar that wraps nothing: only the raw expression value matters here.
     */
    private function grammar(): Grammar
    {
        return new Grammar(new Connection(function () {
            throw new RuntimeException('The vector cast never queries: only the raw SQL is read.');
        }));
    }

    public function test_get_reads_the_floats_back_from_the_in_memory_expression(): void
    {
        $stored = $this->cast->set($this->model, 'embedding', [0.5, -1.25, 0.0, 3.75], []);

        // Right after a save, the attributes still hold the expression.
        $this->assertSame([0.5, -1.25, 0.0, 3.75], $this->cast->get($this->model, 'embedding', $stored, []));
    }

    public function test_get_reads_the_binary_the_database_sends(): void
    {
        $binary = pack('g*', 0.5, -1.25, 0.0, 3.75);

        $this->assertSame([0.5, -1.25, 0.0, 3.75], $this->cast->get($this->model, 'embedding', $binary, []));
    }

    public function test_set_accepts_the_json_string_of_a_provider(): void
    {
        $stored = $this->cast->set($this->model, 'embedding', '[0.1, 0.2, 0.3, 0.4]', []);

        $this->assertSame([0.1, 0.2, 0.3, 0.4], $this->cast->get($this->model, 'embedding', $stored, []));
    }

    public function test_null_stays_null(): void
    {
        $this->assertNull($this->cast->set($this->model, 'embedding', null, []));
        $this->assertNull($this->cast->get($this->model, 'embedding', null, []));
    }

    public function test_set_refuses_a_vector_of_another_width(): void
    {
        $this->expectException(InvalidArgumentException::class);
        $this->expectExceptionMessage('4 expected');

        $this->cast->set($this->model, 'embedding', [0.1, 0.2, 0.3], []);
    }

    public function test_set_refuses_an_empty_vector(): void
    {
        $this->expectException(InvalidArgumentException::class);

        $this->cast->set($this->model, 'embedding', [], []);
    }

    public function test_set_refuses_a_string_that_is_not_json(): void
    {
        $this->expectException(InvalidArgumentException::class);

        $this->cast->set($this->model, 'embedding', 'not-json', []);
    }
}

/**
 * Stand-in model: the cast only needs the class name.
 */
class VectorModel extends Model {}
