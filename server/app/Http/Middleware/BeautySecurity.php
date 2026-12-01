<?php

namespace App\Http\Middleware;

use App\Support\BeautyException;
use Closure;
use Illuminate\Http\Request;

class BeautySecurity
{
    public function handle(Request $request, Closure $next)
    {
        if ($request->is('api/__clerk', 'api/__clerk/*')) return $next($request);
        if ((int) $request->header('Content-Length', 0) > 25_000_000) {
            throw new BeautyException(413, 'Your photo is too large.', 'PHOTO_TOO_LARGE');
        }
        if (!in_array($request->method(), ['GET', 'HEAD', 'OPTIONS'])) {
            $origin = $request->header('Origin');
            if ($origin && (parse_url($origin, PHP_URL_HOST) !== $request->getHost()
                || (parse_url($origin, PHP_URL_PORT) ?: (str_starts_with($origin, 'https:') ? 443 : 80)) !== $request->getPort())) {
                throw new BeautyException(403, 'Cross-site requests are not allowed.', 'ORIGIN_REJECTED');
            }
        }
        $response = $next($request);
        $response->headers->set('Cache-Control', 'private, no-store');
        $response->headers->set('X-Content-Type-Options', 'nosniff');
        return $response;
    }
}
