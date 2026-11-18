<?php

namespace App\Models;

use Database\Factories\ContactMessageFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ContactMessage extends Model
{
    /** @use HasFactory<ContactMessageFactory> */
    use HasFactory;

    public const STATUS_NEW = 'new';

    public const STATUS_READ = 'read';

    public const STATUS_REPLIED = 'replied';

    public const STATUS_ARCHIVED = 'archived';

    /** @var list<string> */
    public const STATUSES = [self::STATUS_NEW, self::STATUS_READ, self::STATUS_REPLIED, self::STATUS_ARCHIVED];

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'read_at' => 'immutable_datetime',
            'replied_at' => 'immutable_datetime',
        ];
    }
}
