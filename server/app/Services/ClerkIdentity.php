<?php

namespace App\Services;

use App\Support\BeautyException;
use Clerk\Backend\Helpers\Jwks\AuthenticateRequest;
use Clerk\Backend\Helpers\Jwks\AuthenticateRequestOptions;
use GuzzleHttp\Exception\ConnectException;
use GuzzleHttp\Exception\RequestException;
use GuzzleHttp\Psr7\Request as PsrRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class ClerkIdentity
{
    public function current(Request $request): ?string
    {
        if ($request->attributes->has('beauty.identity')) return $request->attributes->get('beauty.identity');
        // Cookie-only API, exactly as before. Do not accept browser-controlled identity headers.
        $token = $request->cookies->get('__session');
        if (!$token) return null;
        $secret = config('beauty.clerk_secret');
        if (!$secret) throw new BeautyException(503, 'Sign-in verification is unavailable.', 'AUTH_UNAVAILABLE');
        try {
            $state = AuthenticateRequest::authenticateRequest(
                new PsrRequest('GET', $request->fullUrl(), ['Cookie' => '__session='.$token]),
                new AuthenticateRequestOptions(secretKey: $secret, jwtKey: config('beauty.clerk_jwt_key'), authorizedParties: [$request->getSchemeAndHttpHost()], acceptsToken: ['session_token']),
            );
            if (! $state->isAuthenticated() && app()->environment('local')) {
                Log::warning('Clerk rejected session', ['reason' => $state->getErrorReason()?->getId()]);
            }
            $claims = $state->isAuthenticated() ? $state->toAuth() : null;
            $user = $claims?->sub ?? $claims?->user_id ?? null;
            if (!is_string($user) || !str_starts_with($user, 'user_')) throw new \RuntimeException('Invalid session');
        } catch (\Throwable $exception) {
            if (app()->environment('local') && $exception::class !== \RuntimeException::class) {
                Log::warning('Clerk verification failed', [
                    'type' => $exception::class,
                    'curl_errno' => $exception instanceof ConnectException || $exception instanceof RequestException
                        ? ($exception->getHandlerContext()['errno'] ?? null)
                        : null,
                    'http_status' => $exception instanceof RequestException ? $exception->getResponse()?->getStatusCode() : null,
                ]);
            }
            throw new BeautyException(401, 'Please sign in to continue.', 'SIGN_IN_REQUIRED');
        }
        $request->attributes->set('beauty.identity', $user);
        return $user;
    }

    public function required(Request $request): string
    {
        return $this->current($request) ?? throw new BeautyException(401, 'Please sign in to continue.', 'SIGN_IN_REQUIRED');
    }
}
