<?php

namespace PhpStanRules;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;
use PhpParser\Node;
use PhpParser\Node\Expr\MethodCall;
use PhpParser\Node\Expr\StaticCall;
use PhpParser\Node\Identifier;
use PhpParser\Node\Name;
use PhpParser\Node\Stmt\Do_;
use PhpParser\Node\Stmt\For_;
use PhpParser\Node\Stmt\Foreach_;
use PhpParser\Node\Stmt\While_;
use PHPStan\Analyser\Scope;
use PHPStan\Node\FileNode;
use PHPStan\Reflection\ReflectionProvider;
use PHPStan\Rules\IdentifierRuleError;
use PHPStan\Rules\Rule;
use PHPStan\Rules\RuleErrorBuilder;
use PHPStan\Type\ObjectType;

/**
 * Catches N+1 queries written by hand: User::find() or DB::table() in a loop.
 * Lazy-loaded relations are caught at runtime, see AppServiceProvider.
 *
 * @implements Rule<FileNode>
 */
class NoQueryInLoopRule implements Rule
{
    private const MODEL_QUERIES = [
        'all', 'count', 'create', 'exists', 'find', 'findmany', 'findorfail', 'first', 'firstorcreate',
        'firstorfail', 'firstwhere', 'get', 'insert', 'pluck', 'query', 'sum', 'updateorcreate',
        'where', 'wherein', 'with',
    ];

    private const DB_QUERIES = ['delete', 'insert', 'scalar', 'select', 'selectone', 'statement', 'table', 'update'];

    /** Collection methods that run their callback once per item. */
    private const LOOPING_METHODS = ['each', 'filter', 'flatmap', 'map', 'mapwithkeys', 'reject', 'sum', 'transform'];

    public function __construct(private ReflectionProvider $reflectionProvider) {}

    public function getNodeType(): string
    {
        return FileNode::class;
    }

    public function processNode(Node $node, Scope $scope): array
    {
        return $this->check($node->getNodes(), false);
    }

    /**
     * @param  array<mixed>  $nodes
     * @return list<IdentifierRuleError>
     */
    private function check(array $nodes, bool $inLoop): array
    {
        $errors = [];

        foreach ($nodes as $node) {
            if (is_array($node)) {
                array_push($errors, ...$this->check($node, $inLoop));

                continue;
            }

            if (! $node instanceof Node) {
                continue;
            }

            if ($inLoop && $node instanceof StaticCall && $this->isQuery($node)) {
                $errors[] = $this->error($node);
            }

            foreach ($node->getSubNodeNames() as $name) {
                array_push($errors, ...$this->check([$node->{$name}], $inLoop || $this->repeats($node, $name)));
            }
        }

        return $errors;
    }

    /** Whether this part of the node runs once per iteration. */
    private function repeats(Node $node, string $part): bool
    {
        if ($node instanceof Foreach_ || $node instanceof For_ || $node instanceof While_ || $node instanceof Do_) {
            return $part === 'stmts';
        }

        return $node instanceof MethodCall
            && $part === 'args'
            && $node->name instanceof Identifier
            && in_array($node->name->toLowerString(), self::LOOPING_METHODS, true);
    }

    private function isQuery(StaticCall $call): bool
    {
        if (! $call->class instanceof Name || ! $call->name instanceof Identifier) {
            return false;
        }

        $class = $call->class->toString();
        $method = $call->name->toLowerString();

        if ($class === DB::class) {
            return in_array($method, self::DB_QUERIES, true);
        }

        return in_array($method, self::MODEL_QUERIES, true)
            && $this->reflectionProvider->hasClass($class)
            && (new ObjectType(Model::class))->isSuperTypeOf(new ObjectType($class))->yes();
    }

    private function error(StaticCall $call): IdentifierRuleError
    {
        return RuleErrorBuilder::message('Query inside a loop: it runs once per item (N+1).')
            ->identifier('team.queryInLoop')
            ->line($call->getStartLine())
            ->tip("Run one query before the loop: eager load with ->with('relation'), or fetch all rows with ->whereIn('id', \$ids)->get()->keyBy('id'). For writes, use insert() or upsert() with every row.")
            ->build();
    }
}
