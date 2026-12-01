<!doctype html>
<html lang="{{ $language }}" dir="{{ $language === 'ar' ? 'rtl' : 'ltr' }}">
<body style="margin:0;padding:0;background:#fcfaf8;color:#392637;font-family:Arial,sans-serif">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#fcfaf8">
    <tr><td align="center" style="padding:24px 12px">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#ffffff;border:1px solid #ead9e2;border-radius:18px">
            <tr><td align="center" style="padding:28px 20px;background:#f5e1e8;border-radius:18px 18px 0 0">
                <img src="{{ $message->embed(resource_path('email-logo.png')) }}" width="48" height="48" alt="" style="display:block;margin:0 auto 9px">
                <strong style="font-family:Georgia,serif;color:#392637;font-size:21px;letter-spacing:3px">LUMÉRA</strong>
            </td></tr>
            <tr><td style="padding:26px">
                <p style="margin:0 0 8px;color:#75485d;font-weight:bold;font-size:14px">{{ $greeting }}</p>
                <h1 style="margin:0 0 12px;color:#392637;font-size:27px;line-height:1.25">{{ $heading }}</h1>
                <p style="margin:0 0 20px;line-height:1.55">{{ $intro }}</p>
                <p style="margin:0 0 20px;padding:12px 14px;background:#fcf2f6;color:#75485d;border-radius:10px">
                    {{ $timeLabel }} <strong dir="ltr">{{ $time }}</strong>
                </p>
                @if ($products)
                    <p style="margin:0 0 6px;font-weight:bold;color:#75485d">{{ $productsLabel }}</p>
                    <ol style="margin:0 0 20px;line-height:1.55">
                        @foreach ($products as $product)
                            <li>{{ $product }}</li>
                        @endforeach
                    </ol>
                @endif
                <a href="{{ $routineUrl }}" style="display:inline-block;background:#75485d;color:#ffffff;border-radius:8px;padding:12px 18px;font-weight:bold;text-decoration:none">{{ $button }}</a>
            </td></tr>
            <tr><td style="padding:16px 26px 22px;border-top:1px solid #ead9e2;color:#674b60;font-size:12px;line-height:1.5">
                <a href="{{ $settingsUrl }}" style="color:#75485d">{{ $manage }}</a>
            </td></tr>
        </table>
    </td></tr>
</table>
</body>
</html>
