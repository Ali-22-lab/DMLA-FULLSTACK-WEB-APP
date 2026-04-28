import os
import smtplib
from email.mime.text import MIMEText


def send_email(to_addr, subject, body):
    host = os.getenv("SMTP_HOST", "").strip()
    if not host:
        print(f"\n--- email (set SMTP_HOST to send for real) ---\nTo: {to_addr}\nSubject: {subject}\n{body}\n---\n")
        return

    port = int(os.getenv("SMTP_PORT", "587"))
    user = os.getenv("SMTP_USER", "").strip()
    password = os.getenv("SMTP_PASSWORD", "").strip()
    from_addr = os.getenv("MAIL_FROM", user or "noreply@localhost")

    msg = MIMEText(body, "plain", "utf-8")
    msg["Subject"] = subject
    msg["From"] = from_addr
    msg["To"] = to_addr

    with smtplib.SMTP(host, port, timeout=30) as smtp:
        smtp.starttls()
        if user:
            smtp.login(user, password)
        smtp.sendmail(from_addr, [to_addr], msg.as_string())
