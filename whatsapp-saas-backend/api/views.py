from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.decorators import api_view, action
from django.views.decorators.csrf import csrf_exempt
from .models import ContactGroup, Contact, MessageTemplate, Campaign, CompanySettings, MessageLog
from .serializers import (
    ContactGroupSerializer, ContactSerializer, MessageTemplateSerializer,
    CampaignSerializer, CompanySettingsSerializer
)
from .whatsapp import send_whatsapp_message

class ContactGroupViewSet(viewsets.ModelViewSet):
    queryset = ContactGroup.objects.all().order_by('name')
    serializer_class = ContactGroupSerializer

class ContactViewSet(viewsets.ModelViewSet):
    queryset = Contact.objects.all().order_by('-date_added')
    serializer_class = ContactSerializer

    @action(detail=True, methods=['post'])
    def send_message(self, request, pk=None):
        contact = self.get_object()
        body = request.data.get('body')
        content_sid = request.data.get('content_sid')
        content_variables = request.data.get('content_variables')

        if not body and not content_sid:
            return Response({"error": "Message body or content_sid is required."}, status=status.HTTP_400_BAD_REQUEST)

        result = send_whatsapp_message(
            to_number=contact.phone_number,
            body=body,
            content_sid=content_sid,
            content_variables=content_variables,
            contact=contact
        )

        if result.get('success'):
            return Response(result)
        return Response(result, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class MessageTemplateViewSet(viewsets.ModelViewSet):
    queryset = MessageTemplate.objects.all().order_by('-created_at')
    serializer_class = MessageTemplateSerializer

class CampaignViewSet(viewsets.ModelViewSet):
    queryset = Campaign.objects.all().order_by('-created_at')
    serializer_class = CampaignSerializer

class CompanySettingsViewSet(viewsets.ModelViewSet):
    queryset = CompanySettings.objects.all()
    serializer_class = CompanySettingsSerializer

@api_view(['POST'])
def send_whatsapp_message_view(request):
    to_number = request.data.get('to_number')
    body = request.data.get('body')
    content_sid = request.data.get('content_sid')
    content_variables = request.data.get('content_variables')

    if not to_number:
        return Response({"error": "to_number is required."}, status=status.HTTP_400_BAD_REQUEST)

    if not body and not content_sid:
        return Response({"error": "Message body or content_sid is required."}, status=status.HTTP_400_BAD_REQUEST)

    result = send_whatsapp_message(
        to_number=to_number,
        body=body,
        content_sid=content_sid,
        content_variables=content_variables
    )

    if result.get('success'):
        return Response(result)
    return Response(result, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
def health_check(request):
    return Response({"status": "ok", "message": "Backend is running successfully!"})

@csrf_exempt
@api_view(['POST'])
def twilio_webhook(request):
    data = request.POST

    if 'MessageSid' in data and 'Body' in data:
        MessageLog.objects.create(
            phone_number=data.get('From', ''),
            direction='Inbound',
            message_body=data.get('Body', ''),
            twilio_sid=data.get('MessageSid'),
            status='Received'
        )
        from django.http import HttpResponse
        return HttpResponse('<Response></Response>', content_type='text/xml')

    elif 'MessageSid' in data and 'MessageStatus' in data:
        try:
            msg = MessageLog.objects.get(twilio_sid=data.get('MessageSid'))
            msg.status = data.get('MessageStatus').capitalize()
            msg.save()
        except MessageLog.DoesNotExist:
            pass

    return Response({"status": "ok"})
