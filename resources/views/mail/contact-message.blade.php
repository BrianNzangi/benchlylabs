<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <title>New contact message</title>
</head>
<body style="margin:0;padding:24px;background:#f8fafc;font-family:Arial,sans-serif;color:#334155;">
    <div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:24px;">
        <p style="margin:0 0 4px;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#64748b;">Benchly Labs contact form</p>
        <h1 style="margin:0 0 16px;font-size:20px;color:#172554;">{{ $contactMessage->subject }}</h1>

        <table role="presentation" style="width:100%;border-collapse:collapse;font-size:14px;">
            <tr>
                <td style="padding:6px 0;color:#64748b;">From</td>
                <td style="padding:6px 0;">{{ $contactMessage->name }} &lt;{{ $contactMessage->email }}&gt;</td>
            </tr>
            <tr>
                <td style="padding:6px 0;color:#64748b;">Received</td>
                <td style="padding:6px 0;">{{ $contactMessage->created_at?->toDayDateTimeString() }}</td>
            </tr>
            <tr>
                <td style="padding:6px 0;color:#64748b;">Message ID</td>
                <td style="padding:6px 0;">#{{ $contactMessage->getKey() }}</td>
            </tr>
        </table>

        <div style="margin-top:16px;padding-top:16px;border-top:1px solid #e2e8f0;font-size:14px;line-height:1.7;white-space:pre-line;">{{ $contactMessage->message }}</div>

        <p style="margin:24px 0 0;font-size:12px;color:#64748b;">Reply to this email to respond directly to the submitter. Messages are also available in the admin inbox.</p>
    </div>
</body>
</html>
