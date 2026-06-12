# Forgot Password OTP Logic

## Overview

The forgot-password flow lets a user reset their password from the login page by verifying a 6-digit OTP sent through SMTP email.

Flow:

1. User opens `/forgot-password`.
2. User selects an access role and enters account email.
3. Backend creates a password-reset OTP only if an active user exists for that email and role.
4. Backend stores only an HMAC hash of the OTP in `EmailOtpVerification`.
5. Backend sends the OTP through the configured SMTP account.
6. User verifies the OTP.
7. User enters and confirms a new password.
   The frontend reset form provides an eye button on each password field so users can show or hide the value while typing.
8. Backend updates `User.passwordHash` and consumes the OTP in one transaction.

## API Endpoints

All endpoints are public because the user cannot sign in before password recovery.

```txt
POST /api/v1/auth/forgot-password/send-otp
POST /api/v1/auth/forgot-password/verify-otp
POST /api/v1/auth/forgot-password/reset-password
```

`send-otp` checks the selected role. If the email is not registered for that role, the API returns:

```txt
Your mail is not signed in for this role.
```

## OTP Storage

The flow reuses the existing `EmailOtpVerification` table with:

```txt
purpose = PASSWORD_RESET:<ROLE>
```

The raw OTP is never stored. The stored value is an HMAC hash based on:

```txt
purpose + email + otp
```

The OTP expires after 10 minutes and allows 5 failed verification attempts. When a new OTP is requested for the same email and purpose, older unconsumed OTPs are consumed.

## Password Reset

Password reset requires:

```txt
email
role
verificationId
newPassword
```

The backend checks that the OTP verification is:

- for the same email
- for the same selected role
- purpose `PASSWORD_RESET:<ROLE>`
- verified
- not expired
- not consumed

After validation, the backend hashes the new password with the existing scrypt password utility and consumes the OTP.

## SMTP Configuration

The server uses `server/.env` SMTP values. Existing Gmail-style values are supported:

```env
GMAIL_ID=
GMAIL_APP_PASSWORD=
```

Preferred SMTP values:

```env
SMTP_HOST=
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=
SMTP_PASS=
SMTP_FROM=
SMTP_REPLY_TO=
```

`SMTP_FROM` should be a verified sender for the SMTP provider. `SMTP_REPLY_TO` is optional.

## Spam Deliverability Notes

Application code can improve email quality, but it cannot guarantee inbox placement. To reduce spam risk:

- Use a verified SMTP sender.
- Make `SMTP_FROM` match the authenticated sender or verified domain.
- Configure SPF, DKIM, and DMARC for the sending domain.
- Avoid changing sender identity frequently.
- Keep reset emails short, transactional, and non-promotional.

The implementation sends both plain text and HTML for password reset emails, uses a clear transactional subject, and avoids attachments or marketing content.
