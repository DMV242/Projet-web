<?php

namespace App\Support;

class EmailRules
{
    private const MAX_LENGTH = 190;

    /**
     * Rules of an address that gets an account.
     * Same limits as the users table, which also wants a dot in the domain.
     *
     * @return list<string>
     */
    public static function forNewAddress(): array
    {
        return ['required', 'string', 'email', 'regex:/@.+\..+$/', 'max:'.self::MAX_LENGTH, 'unique:users,email'];
    }
}
