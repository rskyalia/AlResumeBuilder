<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class JobSearchPreference extends Model
{
    use HasUuids;

    protected $fillable = [
        'user_id',
        'resume_id',
        'target_position',
        'preferred_location',
        'employment_types',
        'experience_level',
        'search_keywords',
    ];

    protected function casts(): array
    {
        return [
            'employment_types' => 'array',
            'search_keywords' => 'array',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function resume(): BelongsTo
    {
        return $this->belongsTo(Resume::class);
    }
}
