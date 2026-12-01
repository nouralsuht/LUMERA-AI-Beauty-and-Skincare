<?php

namespace App\Support;

class BeautyException extends \RuntimeException
{
    public function __construct(public int $status, string $message, public string $errorCode = 'REQUEST_FAILED')
    {
        parent::__construct($message);
    }
}
