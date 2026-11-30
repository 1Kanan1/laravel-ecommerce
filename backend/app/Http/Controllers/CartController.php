<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\AddCartItemRequest;
use App\Http\Requests\UpdateCartItemRequest;
use App\Http\Resources\CartResource;
use App\Models\CartItem;
use App\Models\User;
use App\Services\CartService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

final class CartController extends Controller
{
    public function show(Request $request, CartService $service): JsonResponse
    {
        return new CartResource(
            $service->getCart($this->authenticatedUser($request)),
        )
            ->response()
            ->setStatusCode(200);
    }

    public function addItem(
        AddCartItemRequest $request,
        CartService $service,
    ): JsonResponse {
        $cart = $service->addItem(
            $this->authenticatedUser($request),
            $request->toDto(),
        );

        return new CartResource($cart)
            ->response()
            ->setStatusCode(200);
    }

    public function updateItem(
        UpdateCartItemRequest $request,
        CartItem $cartItem,
        CartService $service,
    ): CartResource {
        Gate::authorize('update', $cartItem);

        return new CartResource($service->updateItem(
            $cartItem,
            $request->toDto(),
        ));
    }

    public function removeItem(
        CartItem $cartItem,
        CartService $service,
    ): CartResource {
        Gate::authorize('delete', $cartItem);

        return new CartResource($service->removeItem($cartItem));
    }

    private function authenticatedUser(Request $request): User
    {
        $user = $request->user();

        if (! $user instanceof User) {
            abort(401);
        }

        return $user;
    }
}
