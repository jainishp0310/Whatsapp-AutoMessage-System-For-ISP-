from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    health_check, ContactGroupViewSet, ContactViewSet, 
    MessageTemplateViewSet, CampaignViewSet, CompanySettingsViewSet,
    twilio_webhook, send_whatsapp_message_view
)

router = DefaultRouter()
router.register(r'groups', ContactGroupViewSet)
router.register(r'contacts', ContactViewSet)
router.register(r'templates', MessageTemplateViewSet)
router.register(r'campaigns', CampaignViewSet)
router.register(r'settings', CompanySettingsViewSet)

urlpatterns = [
    path('health/', health_check, name='health_check'),
    path('webhook/twilio/', twilio_webhook, name='twilio_webhook'),
    path('messages/send/', send_whatsapp_message_view, name='send_message'),
    path('', include(router.urls)),
]
