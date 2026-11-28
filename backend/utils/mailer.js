const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 465),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

async function sendOtpEmail(toEmail, otpCode, customerName = 'Guest') {
  const fromName = process.env.SMTP_FROM_NAME || "Neha's Restaurant";
  const fromEmail = process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER;

  const info = await transporter.sendMail({
    from: `"${fromName}" <${fromEmail}>`,
    to: toEmail,
    subject: `Your Neha's Restaurant Table Booking OTP: ${otpCode}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px; background: #ffffff;">
        <h2 style="color: #c85a32; margin-top: 0;">Neha's Restaurant</h2>
        <p style="color: #374151; font-size: 15px;">Hello ${customerName},</p>
        <p style="color: #374151; font-size: 15px;">Use the verification code below to confirm your table reservation:</p>
        <div style="margin: 24px 0; padding: 16px; text-align: center; background: #fef3c7; border-radius: 8px; border: 1px dashed #d97706;">
          <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #92400e;">${otpCode}</span>
        </div>
        <p style="color: #6b7280; font-size: 13px;">This code is valid for 10 minutes. If you did not request this, please ignore this email.</p>
      </div>
    `,
  });

  return info;
}

async function sendBookingConfirmationEmail(booking) {
  const fromName = process.env.SMTP_FROM_NAME || 'Technorapide';
  const fromEmail = process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER;

  const info = await transporter.sendMail({
    from: `"${fromName}" <${fromEmail}>`,
    to: booking.customerEmail,
    subject: `Reservation Confirmed: Table ${booking.tableNumber} (${booking.bookingCode})`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px; background: #ffffff;">
        <h2 style="color: #047857; margin-top: 0;">Reservation Confirmed!</h2>
        <p style="color: #374151;">Dear ${booking.customerName}, your table at <strong>Neha's Restaurant</strong> is reserved.</p>
        <table style="width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 14px;">
          <tr><td style="padding: 8px; border-bottom: 1px solid #f3f4f6; color: #6b7280;">Booking Code</td><td style="padding: 8px; border-bottom: 1px solid #f3f4f6; font-weight: bold;">${booking.bookingCode}</td></tr>
          <tr><td style="padding: 8px; border-bottom: 1px solid #f3f4f6; color: #6b7280;">Table</td><td style="padding: 8px; border-bottom: 1px solid #f3f4f6; font-weight: bold;">${booking.tableNumber} (${booking.zone})</td></tr>
          <tr><td style="padding: 8px; border-bottom: 1px solid #f3f4f6; color: #6b7280;">Date & Time</td><td style="padding: 8px; border-bottom: 1px solid #f3f4f6; font-weight: bold;">${booking.date} at ${booking.timeSlot}</td></tr>
          <tr><td style="padding: 8px; border-bottom: 1px solid #f3f4f6; color: #6b7280;">Guests</td><td style="padding: 8px; border-bottom: 1px solid #f3f4f6; font-weight: bold;">${booking.guests}</td></tr>
        </table>
        <p style="color: #6b7280; font-size: 13px;">We look forward to hosting you!</p>
      </div>
    `,
  });

  return info;
}

module.exports = { sendOtpEmail, sendBookingConfirmationEmail };
