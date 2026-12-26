<?php

namespace App\Policies;

use App\Models\SavedJob;
use App\Models\User;

class SavedJobPolicy
{
    /**
     * Determine whether the user can view the saved job.
     */
    public function view(User $user, SavedJob $savedJob): bool
    {
        return $user->id === $savedJob->user_id;
    }

    /**
     * Determine whether the user can update the saved job.
     */
    public function update(User $user, SavedJob $savedJob): bool
    {
        return $user->id === $savedJob->user_id;
    }

    /**
     * Determine whether the user can delete the saved job.
     */
    public function delete(User $user, SavedJob $savedJob): bool
    {
        return $user->id === $savedJob->user_id;
    }
}
