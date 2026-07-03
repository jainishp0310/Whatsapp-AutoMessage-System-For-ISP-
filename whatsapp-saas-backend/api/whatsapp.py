import json
from twilio.rest import Client
from .models import CompanySettings, MessageLog

def get_twilio_client():
    settings = CompanySettings.objects.first()
    if not settings or not settings.twilio_account_sid or not settings.twilio_auth_token:
        raise Exception("Twilio is not configured in Company Settings.")
    client = Client(settings.twilio_account_sid, settings.twilio_auth_token)
    return client, settings.twilio_whatsapp_number

def send_whatsapp_message(to_number, body=None, content_sid=None, content_variables=None, contact=None):
    try:
        client, from_number = get_twilio_client()

        to_number = to_number.replace(' ', '')
        if not to_number.startswith('whatsapp:'):
            if not to_number.startswith('+'):
                to_number = f"+{to_number}"
            to_number = f"whatsapp:{to_number}"

        if not from_number.startswith('whatsapp:'):
            from_number = f"whatsapp:{from_number}"

        kwargs = {
            "from_": from_number,
            "to": to_number
        }

        if content_sid:
            kwargs["content_sid"] = content_sid
            if content_variables:
                kwargs["content_variables"] = json.dumps(content_variables)
        elif body:
            kwargs["body"] = body
        else:
            raise ValueError("Either body or content_sid must be provided")

        message = client.messages.create(**kwargs)

        MessageLog.objects.create(
            contact=contact,
            phone_number=to_number,
            direction='Outbound',
            message_body=body or f"Sent template: {content_sid}",
            twilio_sid=message.sid,
            status=message.status.capitalize() if message.status else 'Sent'
        )
        return {"success": True, "sid": message.sid, "status": message.status}

    except Exception as e:
        MessageLog.objects.create(
            contact=contact,
            phone_number=to_number,
            direction='Outbound',
            message_body=body or f"Failed template: {content_sid}",
            status='Failed'
        )
        return {"success": False, "error": str(e)}
