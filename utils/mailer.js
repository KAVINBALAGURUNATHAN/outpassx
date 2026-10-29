const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Demo accounts live on example.com and never receive mail
const isDemoEmail = email => /@example\.com$/i.test(email);

async function sendOtpMail(to, otp) {
  if (isDemoEmail(to) || !process.env.EMAIL_USER) return false;
  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to,
    subject: 'CIT OutpassX OTP',
    text: `Your OTP is ${otp}. It is valid for 5 minutes.`
  });
  return true;
}

module.exports = sendOtpMail;
module.exports.isDemoEmail = isDemoEmail;
