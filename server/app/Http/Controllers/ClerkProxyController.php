<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

/** Production-only same-origin Clerk Frontend API proxy, before any beauty authentication. */
class ClerkProxyController extends Controller
{
    public function __invoke(Request $request, string $path = '')
    {
        abort_unless(app()->environment('production') && config('beauty.clerk_secret'), 404);
        $target = 'https://frontend-api.clerk.dev/'.ltrim($path, '/');
        if ($request->getQueryString()) $target .= '?'.$request->getQueryString();
        $headers = $request->headers->all();
        foreach (['host', 'connection', 'transfer-encoding', 'content-length', 'accept-encoding', 'clerk-secret-key', 'clerk-proxy-url'] as $key) unset($headers[$key]);
        $headers['Clerk-Proxy-Url'] = $request->getSchemeAndHttpHost().'/api/__clerk';
        $headers['Clerk-Secret-Key'] = config('beauty.clerk_secret');
        $headers['X-Forwarded-For'] = $request->ip();
        $upstream = Http::withHeaders($headers)->withOptions(['allow_redirects' => false, 'decode_content' => false])
            ->timeout(30)->send($request->method(), $target, ['body' => $request->getContent()]);
        $out = response($upstream->body(), $upstream->status());
        foreach ($upstream->headers() as $key => $values) {
            if (!in_array(strtolower($key), ['connection', 'transfer-encoding', 'keep-alive', 'content-length'])) $out->headers->set($key, $values);
        }
        if (!in_array($upstream->status(), [204, 304])) $out->headers->set('Content-Length', (string) strlen($upstream->body()));
        return $out;
    }
}
