<?php

namespace PhpStanRules;

use PhpParser\Node;
use PHPStan\Analyser\Scope;
use PHPStan\Node\FileNode;
use PHPStan\Rules\Rule;
use PHPStan\Rules\RuleErrorBuilder;

/**
 * Keeps files small enough to review in one go.
 *
 * @implements Rule<FileNode>
 */
class MaxFileLinesRule implements Rule
{
    private const DEFAULT_MAX_LINES = 300;

    public function __construct(private int $maxLines = self::DEFAULT_MAX_LINES) {}

    public function getNodeType(): string
    {
        return FileNode::class;
    }

    public function processNode(Node $node, Scope $scope): array
    {
        $lines = count(file($scope->getFile()) ?: []);

        if ($lines <= $this->maxLines) {
            return [];
        }

        return [
            RuleErrorBuilder::message("File has {$lines} lines, the limit is {$this->maxLines}.")
                ->identifier('team.maxFileLines')
                ->line(1)
                ->tip('Split it by responsibility: validation in a Form Request, business logic in an Action or Service, output in an API Resource.')
                ->build(),
        ];
    }
}
