# Role-Based Login And Forgot Password Logic

## Purpose

IQAMS users select a role before signing in or requesting a password reset. The backend now treats that selected role as part of the authentication contract.

This prevents a user from selecting one role in the UI while authenticating with an email that belongs to another role.

## Login Contract

Login request:

```txt
POST /api/v1/auth/login
```

Body:

```json
{
  "email": "user@example.com",
  "password": "password",
  "role": "IQAC"
}
```

Allowed roles:

```txt
ADMINISTRATOR
IQAC
HOD
FACULTY
```

The backend first finds the active user by email, then checks whether `User.role` matches the selected role. If the role does not match, login is rejected with:

```txt
EMAIL_NOT_REGISTERED_FOR_ROLE
Your mail is not signed in for this role.
```

The client login password field uses the shared eye-button password input so users can show or hide the typed value before submitting.

Role-based login destinations:

```txt
ADMINISTRATOR -> /dashboard
IQAC -> /iqac-dashboard
HOD -> /hod-dashboard
FACULTY -> /faculty-dashboard
```

## Forgot Password Contract

The forgot-password first step requires both:

```txt
role
email
```

The backend sends an OTP only when the email belongs to an active user with the selected role. If not, the user sees:

```txt
Your mail is not signed in for this role.
```

The reset-password step uses the same shared password input for both new password fields.

## Role-Bound OTPs

Forgot-password OTPs are stored in `EmailOtpVerification` with a role-specific purpose:

```txt
PASSWORD_RESET:ADMINISTRATOR
PASSWORD_RESET:IQAC
PASSWORD_RESET:HOD
PASSWORD_RESET:FACULTY
```

Because the role is part of the OTP purpose, an OTP requested for one role cannot be used to reset another role.

## Important Schema Note

The current database has `User.email` marked unique. That means the same email cannot exist as multiple separate `User` records with different roles.

The role check still matters because it prevents a valid email/password pair from being accepted when the user chooses the wrong role in the UI.
