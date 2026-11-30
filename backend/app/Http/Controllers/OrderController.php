<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Resources\OrderResource;
use App\Models\Order;
use App\Services\OrderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Gate;

final class OrderController extends Controller
{
    public function index(
        Request $request,
        OrderService $service,
    ): AnonymousResourceCollection {
        return OrderResource::collection(
            $service->listForUser($this->authenticatedUser($request)),
        );
    }

    public function show(Order $order): OrderResource
    {
        Gate::authorize('view', $order);

        return new OrderResource($order->load('items'));
    }

    public function store(Request $request, OrderService $service): JsonResponse
    {
        $order = $service->checkout($this->authenticatedUser($request));

        return new OrderResource($order)
            ->response()
            ->setStatusCode(201);
    }
}
