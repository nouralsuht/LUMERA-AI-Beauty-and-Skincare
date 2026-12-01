<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});
Route::view('/admin/login', 'admin.login');
Route::view('/admin/customers', 'admin.login');
Route::view('/admin/feedback', 'admin.login');
Route::view('/admin/reviews', 'admin.login');

Route::view('/admin/ai-usage', 'admin.login');
