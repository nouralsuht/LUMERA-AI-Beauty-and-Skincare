<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__ . '/../routes/web.php',
        api: __DIR__ . '/../routes/api.php',
        commands: __DIR__ . '/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->redirectGuestsTo(
            fn (Request $request) => $request->is('api/*') ? null : route('login'),
        );
        $middleware->trustProxies(at: '*');
        // React's contract distinguishes empty label text from null; never coerce it.
        $middleware->remove([
            \Illuminate\Foundation\Http\Middleware\ConvertEmptyStringsToNull::class,
            \Illuminate\Foundation\Http\Middleware\TrimStrings::class,
        ]);
        $middleware->api(append: [\App\Http\Middleware\BeautySecurity::class]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn(Request $request) => $request->is('api/*') || $request->expectsJson(),
        );
        $exceptions->render(function (\App\Support\BeautyException $e) {
            return response()->json(['error' => $e->getMessage(), 'code' => $e->errorCode], $e->status);
        });
        $exceptions->dontReport([\App\Support\BeautyException::class]);
        // Never serialize exception context containing an image, prompt, connection string or cookie.
        $exceptions->report(function (\Throwable $e) {
            \Illuminate\Support\Facades\Log::error('Beauty request failed', ['type' => get_class($e)]);
            return false;
        });
        $exceptions->render(function (\Throwable $e, Request $request) {
            if (
                $request->is('api/*')
                && !($e instanceof \Symfony\Component\HttpKernel\Exception\HttpExceptionInterface)
                && !($e instanceof \Illuminate\Validation\ValidationException)
                && !($e instanceof \Illuminate\Auth\AuthenticationException)
            ) {
                return response()->json([
                    'error' => 'The service is temporarily unavailable. Please try again.',
                    'code' => 'SERVICE_UNAVAILABLE',
                ], 502);
            }
        });
    })->create();
