<?php

namespace PhpStanRules;

use PhpParser\Node;
use PhpParser\Node\Const_;
use PhpParser\Node\DeclareItem;
use PhpParser\Node\Scalar\Float_;
use PhpParser\Node\Scalar\Int_;
use PhpParser\Node\Stmt\EnumCase;
use PHPStan\Analyser\Scope;
use PHPStan\Node\FileNode;
use PHPStan\Rules\IdentifierRuleError;
use PHPStan\Rules\Rule;
use PHPStan\Rules\RuleErrorBuilder;

/**
 * Every number other than 0 and 1 needs a name.
 *
 * @implements Rule<FileNode>
 */
class NoMagicNumberRule implements Rule
{
    private const ALLOWED = [0, 1];

    public function getNodeType(): string
    {
        return FileNode::class;
    }

    public function processNode(Node $node, Scope $scope): array
    {
        return $this->check($node->getNodes());
    }

    /**
     * @param  array<mixed>  $nodes
     * @return list<IdentifierRuleError>
     */
    private function check(array $nodes): array
    {
        $errors = [];

        foreach ($nodes as $node) {
            if (is_array($node)) {
                array_push($errors, ...$this->check($node));

                continue;
            }

            // These nodes already give the number a name.
            if (! $node instanceof Node || $node instanceof Const_ || $node instanceof EnumCase || $node instanceof DeclareItem) {
                continue;
            }

            if ($node instanceof Int_ || $node instanceof Float_) {
                if (! in_array($node->value, self::ALLOWED)) {
                    $errors[] = $this->error($node);
                }

                continue;
            }

            array_push($errors, ...$this->check(array_map(fn (string $name): mixed => $node->{$name}, $node->getSubNodeNames())));
        }

        return $errors;
    }

    private function error(Int_|Float_ $number): IdentifierRuleError
    {
        return RuleErrorBuilder::message("Magic number {$number->value}.")
            ->identifier('team.magicNumber')
            ->line($number->getStartLine())
            ->tip('Name it: a class constant (private const MAX_ATTEMPTS = 5), a config() value if it depends on the environment, or Response::HTTP_* for a status code.')
            ->build();
    }
}
