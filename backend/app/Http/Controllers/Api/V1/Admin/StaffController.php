<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class StaffController extends Controller
{
    /**
     * Staff members who can be assigned to a project.
     */
    public function index(): AnonymousResourceCollection
    {
        $staff = User::query()
            ->whereIn('role', [UserRole::Admin->value, UserRole::Manager->value, UserRole::SupportStaff->value, UserRole::Developer->value])
            ->orderBy('first_name')
            ->get();

        return UserResource::collection($staff);
    }
}
