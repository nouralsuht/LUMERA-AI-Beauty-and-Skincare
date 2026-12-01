<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\JsonResponse; //Represents an HTTP response containing JSON data.
use Illuminate\Http\Request; //Provides access to incoming HTTP request data sent by the client.
use Illuminate\Support\Facades\Hash; //Provides methods for securely hashing and checking passwords.

class AdminAuthController extends Controller
{

    public function login(Request $request): JsonResponse
    {
        // Validate incoming request data
        $data = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);
        //         How does it work?
        // 1. Laravel receives the request data.
        // 2. It checks the validation rules.
        // 3. If validation succeeds, the validated data is stored in $data.
        // 4. If validation fails, Laravel automatically returns a 422 Unprocessable Content response, usually containing validation error messages.
        // 5. The remaining code does not execute if validation fails.
        // $data contains only the validated fields returned by the validation process.


        // Find the user by email
        $user = User::where('email', $data['email'])->first();

        // User::	Access the User Model.
        // where()	Adds a condition to the database query.
        // 'email'	The database column to search in.
        // $data['email']	The email received from the validated request.
        // first()	Retrieves the first matching record.
        //         Possible Results:
        // - If the user exists: Laravel returns a User Model object.
        // - If the user does not exist: Laravel returns null.



        // Verify that the user exists and the password is correct
        if (!$user || !Hash::check($data['password'], $user->password)) {
            return response()->json([
                'message' => 'Invalid email or password.',
            ], 401); // Returns a JSON response with HTTP status code 401.
            //This indicates that the authentication credentials are invalid.
        }
        //  hash::check() compares the plain-text password submitted by the user with the hashed password stored in the database.
        // $data['password']	Plain-text password received from the request.
        // $user->password	Hashed password stored in the users table.
        // Check if the user has the admin role
        //         Hash::check() returns:
        // - true: The password matches.
        // - false: The password does not match.



        // Check User Role (Authorization)
        if ($user->role !== 'admin') {
            return response()->json([
                'message' => 'Administrator access is required.',
            ], 403);
        }
        //A 403 Forbidden response means the user has been authenticated successfully but does not have permission to access the requested administrator functionality.



        // Generate an API token using Laravel Sanctum
        //The createToken() method is provided by Laravel Sanctum through the HasApiTokens Trait.
        $token = $user->createToken('admin-postman');


        // Return the plain-text token
        return response()->json([
            'token' => $token->plainTextToken,
        ]);
    }

    public function logout(Request $request): JsonResponse //Logout (Token Revocation)
    {
        $request->user()->currentAccessToken()->delete();// currentAccessToken() : Retrieve the access token currently being used by the authenticated user.
                                                    //delete() : Revoke the current access token.

        return response()->json([
            'message' => 'Logged out successfully.',
        ]);
    }
}
    //This logout() method is responsible for logging out the authenticated user by deleting the API token currently being used.

    // Main idea: When a user logs out, Sanctum deletes the current access token from the personal_access_tokens table. The deleted token can no longer be used to authenticate future requests.
//     How does Laravel know which user is authenticated?
// 1. The client sends an API request.
// 2. The client includes the Sanctum token in the Authorization header.
// 3. The auth:sanctum middleware checks the token.
// 4. Sanctum identifies the user associated with that token.
// 5. $request->user() returns that user's model.
// }

// Why use auth:sanctum?

// Because only authenticated users should be allowed to log out using their current API token.




// Main responsibilities:
// 1. Validate the incoming request data.
// 2. Find the user by email.
// 3. Verify the password.
// 4. Check whether the user has an admin role.
// 5. Generate an API token using Laravel Sanctum.
// 6. Return the plain-text token as a JSON response.

// Concept	Meaning	Example
// Authentication	Who are you?	Verify email and password.
// Authorization	What are you allowed to do?	Check whether the user's role is admin.

// A Trait is a PHP mechanism that allows a class to reuse methods from another reusable code structure without extending another class.

// HasApiTokens provides the User Model with methods for managing API tokens.

// What happens when calling createToken()?
// 1. Sanctum generates a new random API token.
// 2. Sanctum hashes the token.
// 3. The hashed token and related information are stored in the personal_access_tokens table.
// 4. The token is associated with the user who generated it.
// 5. Sanctum returns a NewAccessToken object containing the plain-text token and its database record.