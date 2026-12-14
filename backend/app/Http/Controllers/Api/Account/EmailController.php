<?php

namespace App\Http\Controllers\Api\Account;

use App\Actions\Account\RequestEmailChange;
use App\Http\Controllers\Controller;
use App\Http\Requests\Account\ChangeEmailRequest;
use App\Models\User;
use Illuminate\Container\Attributes\CurrentUser;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;

class EmailController extends Controller
{
    /**
     * Ask to change my email
     *
     * The current address works until the link sent to the new one is opened.
     */
    public function update(ChangeEmailRequest $request, #[CurrentUser] User $user, RequestEmailChange $requestEmailChange): JsonResponse
    {
        $requestEmailChange->handle($user, $request->string('email'));

        return response()->json(['message' => 'Un lien vient de partir à la nouvelle adresse.'], Response::HTTP_ACCEPTED);
    }
}
