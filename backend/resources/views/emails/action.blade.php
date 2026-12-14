{{-- Email with one button. Outlook needs tables, inline styles and the padding on the cells. --}}
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="color-scheme" content="light">
    <title>{{ $subject }}</title>
</head>
<body style="margin:0; padding:0; background-color:#F4F4F5;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#F4F4F5">
    <tr>
        <td align="center" style="padding:32px 16px;">
            {{-- Outlook on Windows ignores max-width. --}}
            <!--[if mso]><table role="presentation" width="520" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:520px; font-family:'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                <tr>
                    <td style="padding:0 0 20px;">
                        <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                            <tr>
                                <td width="32" height="32" align="center" valign="middle" bgcolor="#18181B" style="border-radius:8px; color:#F97316; font-size:18px; font-weight:bold; line-height:32px;">N</td>
                                <td style="padding-left:10px; color:#18181B; font-size:20px; font-weight:600; line-height:32px;">Nexora</td>
                            </tr>
                        </table>
                    </td>
                </tr>
                <tr>
                    <td bgcolor="#FFFFFF" style="padding:32px; border:1px solid #E4E4E7; border-radius:14px; color:#3F3F46; font-size:15px; line-height:24px;">
                        <h1 style="margin:0 0 16px; color:#18181B; font-size:22px; font-weight:600; line-height:30px;">{{ $subject }}</h1>
                        <p style="margin:0 0 12px;">{{ $greeting }}</p>
                        @foreach ($introLines as $line)
                            <p style="margin:0 0 12px;">{{ $line }}</p>
                        @endforeach
                        <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:24px 0;">
                            <tr>
                                <td bgcolor="#C2410C" style="padding:12px 22px; border-radius:8px;">
                                    <a href="{{ $actionUrl }}" style="color:#FFFFFF; font-size:15px; font-weight:600; text-decoration:none;">{{ $actionText }}</a>
                                </td>
                            </tr>
                        </table>
                        @foreach ($outroLines as $line)
                            <p style="margin:0 0 12px; color:#71717A; font-size:14px; line-height:21px;">{{ $line }}</p>
                        @endforeach
                        {{-- The full address is too long to show: it stays in the text version. --}}
                        <p style="margin:0 0 20px; color:#71717A; font-size:14px; line-height:21px;">Le bouton ne s’affiche pas ? <a href="{{ $actionUrl }}" style="color:#C2410C; text-decoration:underline;">Ouvrez ce lien</a>.</p>
                        <p style="margin:0;">{{ $salutation }}</p>
                    </td>
                </tr>
            </table>
            <!--[if mso]></td></tr></table><![endif]-->
        </td>
    </tr>
</table>
</body>
</html>
