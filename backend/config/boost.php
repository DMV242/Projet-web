<?php

// Laravel Boost generates AGENTS.md, CLAUDE.md and the agent skills.
// Our own rules live in .ai/guidelines. Run `composer agents` after a change.
return [

    // We deploy to a VPS, not to Laravel Cloud.
    'guidelines' => [
        'exclude' => ['deployments'],
    ],

    // The UI lives in ../frontend, so the Tailwind skill is useless here.
    'skills' => [
        'exclude' => ['deploying-to-cloud', 'tailwindcss-development'],
    ],

];
