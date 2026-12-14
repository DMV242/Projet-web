<?php

namespace App\Http\Controllers\Api\Auth;

use App\Actions\Auth\RegisterOrganization;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\RegisterRequest;
use App\Http\Resources\UserResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;

class RegisterController extends Controller
{
    /**
     * Create an organization and its admin
     */
    public function __invoke(RegisterRequest $request, RegisterOrganization $register): JsonResponse
    {
        $user = $register->handle(
            $request->string('organization_name'),
            $request->string('name'),
            $request->string('email'),
            $request->string('password'),
        );

        return UserResource::make($user)->response()->setStatusCode(Response::HTTP_CREATED);
    }
}
