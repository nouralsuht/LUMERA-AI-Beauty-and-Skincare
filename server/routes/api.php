<?php
 
use App\Http\Controllers\AdminAuthController;
use App\Http\Controllers\AdminCustomerController;
use App\Http\Controllers\AdminOverviewController;
use App\Http\Controllers\AdminAiUsageController;
use App\Http\Controllers\BeautyController as Beauty;
use App\Http\Controllers\CatalogController;
use App\Http\Controllers\ClerkProxyController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\FeedbackController;

Route::any('/__clerk/{path?}', ClerkProxyController::class)->where('path', '.*');
Route::get('/admin/customers', AdminCustomerController::class)->middleware('auth:sanctum');
Route::match(['get', 'patch'], '/admin/ai-usage', AdminAiUsageController::class)->middleware('auth:sanctum');
Route::post('/admin/ai-usage/plans', [AdminAiUsageController::class, 'createPlan'])->middleware('auth:sanctum');
Route::patch('/admin/ai-usage/membership', [AdminAiUsageController::class, 'membership'])->middleware('auth:sanctum');
Route::get('/admin/overview', AdminOverviewController::class)->middleware('auth:sanctum');
Route::get('/admin/feedback', [FeedbackController::class, 'adminIndex'])->middleware('auth:sanctum');
Route::patch('/admin/feedback/{id}', [FeedbackController::class, 'adminUpdateStatus'])
    ->whereNumber('id')->middleware('auth:sanctum');
Route::post('/admin/login', [AdminAuthController::class, 'login'])->middleware('throttle:5,1');
Route::Post('/admin/logout',[AdminAuthController::class,'logout'])->middleware('auth:sanctum');
Route::get('/healthz', function () {
    \Illuminate\Support\Facades\DB::select('SELECT 1');
    return response()->json(['status' => 'ok']);
});
Route::post('/billing/stripe/confirm', [\App\Http\Controllers\BeautyStripeController::class, 'confirm'])->middleware('throttle:10,1');
Route::post('/billing/stripe/webhook', [\App\Http\Controllers\BeautyStripeController::class, 'webhook']);
Route::post('/billing/stripe/checkout', [\App\Http\Controllers\BeautyStripeController::class, 'checkout'])->middleware('throttle:10,1');
Route::prefix('beauty')->group(function () {
    Route::get('/summary', [Beauty::class, 'summary']);
    Route::put('/profile', [Beauty::class, 'profile']);
    Route::get('/analyses', [Beauty::class, 'analyses']);
    Route::get('/analyses/{id}/photo', [Beauty::class, 'analysisPhoto'])->whereNumber('id');
    Route::post('/analyses', [Beauty::class, 'analyze']);
    Route::delete('/analyses/{id}', [Beauty::class, 'deleteRecord'])->whereNumber('id')->name('beauty.delete.analysis');
    Route::get('/products', [Beauty::class, 'products']);
    Route::post('/products/read', [Beauty::class, 'readProduct']);
    Route::post('/products', [Beauty::class, 'saveProduct']);
    Route::put('/products/{id}', [Beauty::class, 'saveProduct'])->whereNumber('id');
    Route::delete('/products/{id}', [Beauty::class, 'deleteRecord'])->whereNumber('id')->name('beauty.delete.product');
    Route::get('/routine', [Beauty::class, 'routine']);
    Route::post('/routine', [Beauty::class, 'generateRoutine']);
    Route::get('/recommendations', CatalogController::class);
    Route::get('/reminders', [Beauty::class, 'reminders']);
    Route::put('/reminders', [Beauty::class, 'saveReminders']);
    Route::get('/looks', [Beauty::class, 'looks']);
    Route::post('/looks', [Beauty::class, 'saveLook']);
    Route::put('/looks/{id}', [Beauty::class, 'updateLook'])->whereNumber('id');
    Route::delete('/looks/{id}', [Beauty::class, 'deleteRecord'])->whereNumber('id')->name('beauty.delete.look');
    Route::delete('/data', [Beauty::class, 'clearData']);
});

 Route::post('/feedback', [FeedbackController::class, 'store']);