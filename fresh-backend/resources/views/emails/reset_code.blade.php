<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>EasyTicket Password Reset</title>
<style>
  body { margin: 0; padding: 0; font-family: 'Segoe UI', Arial, sans-serif; background: #f4f4f4; }
  .wrapper { max-width: 480px; margin: 40px auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.08); }
  .header { background: linear-gradient(135deg, #0d7a55, #12b87e); padding: 32px 40px; text-align: center; }
  .header h1 { margin: 0; color: #fff; font-size: 28px; font-weight: 900; letter-spacing: -0.5px; }
  .header p { margin: 6px 0 0; color: rgba(255,255,255,0.85); font-size: 13px; }
  .body { padding: 40px; }
  .body p { color: #374151; font-size: 15px; line-height: 1.6; margin: 0 0 16px; }
  .code-box { margin: 24px 0; text-align: center; background: #f0fdf4; border: 2px dashed #22c55e; border-radius: 12px; padding: 28px 20px; }
  .code-box .code { font-size: 48px; font-weight: 900; letter-spacing: 12px; color: #0d7a55; font-family: 'Courier New', monospace; }
  .code-box .label { margin-top: 8px; font-size: 12px; color: #6b7280; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; }
  .notice { background: #fef3c7; border-left: 4px solid #f59e0b; border-radius: 4px; padding: 12px 16px; font-size: 13px; color: #92400e; margin: 24px 0 0; }
  .footer { background: #f9fafb; padding: 20px 40px; text-align: center; font-size: 12px; color: #9ca3af; border-top: 1px solid #e5e7eb; }
</style>
</head>
<body>
<div class="wrapper">
  <div class="header">
    <h1>🎫 EasyTicket</h1>
    <p>Cambodia's #1 Sports Ticket Platform</p>
  </div>
  <div class="body">
    <p>Hello,</p>
    <p>You requested to reset your EasyTicket account password. Use the code below to continue. <strong>Do not share this code with anyone.</strong></p>
    <div class="code-box">
      <div class="code">{{$code}}</div>
      <div class="label">Password Reset Code</div>
    </div>
    <p>Enter this 6-digit code on the reset page within <strong>10 minutes</strong>.</p>
    <div class="notice">
      ⚠️ If you did not request a password reset, please ignore this email. Your account remains secure.
    </div>
  </div>
  <div class="footer">
    &copy; {{date('Y')}} EasyTicket · Cambodia's Sports Ticketing Platform
  </div>
</div>
</body>
</html>
