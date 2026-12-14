<?php

namespace App\Support;

/**
 * Links sent by email. They open the frontend, which then calls the API.
 */
class FrontendUrl
{
    /**
     * Values go after the "#": browsers never send that part to a server or to its logs.
     *
     * @param  array<string, string>  $values
     */
    public static function to(string $path, array $values): string
    {
        $base = config('app.frontend_url');

        return rtrim(is_string($base) ? $base : '', '/').$path.'#'.http_build_query($values);
    }
}
