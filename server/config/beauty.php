<?php

return [
    'public_url' => env('LUMERA_PUBLIC_URL', env('APP_URL', 'http://localhost')),
    'clerk_secret' => env('CLERK_SECRET_KEY'),
    'clerk_jwt_key' => env('CLERK_JWT_KEY'),
    'admin_clerk_user_id' => env('LUMERA_ADMIN_CLERK_USER_ID'),
    'nvidia_key' => env('NVIDIA_API_KEY'),
    'nvidia_model' => env('NVIDIA_AI_MODEL', 'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning'),
    'openai_key' => env('AI_INTEGRATIONS_OPENAI_API_KEY'),
    'openai_url' => env('AI_INTEGRATIONS_OPENAI_BASE_URL'),
];
