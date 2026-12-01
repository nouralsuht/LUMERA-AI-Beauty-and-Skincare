<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Artisan::command('reminders:send-email', function () {
    $count = app(\App\Services\RoutineReminderMailer::class)->sendDue();
    $this->info("Processed {$count} routine reminder email(s).");
})->purpose('Send due email reminders for morning and evening routines')
    ->everyMinute()->withoutOverlapping(5);
