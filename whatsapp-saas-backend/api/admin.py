from django.contrib import admin
from unfold.admin import ModelAdmin
from .models import ContactGroup, Contact, MessageTemplate, Campaign, CompanySettings

@admin.register(ContactGroup)
class ContactGroupAdmin(ModelAdmin):
    list_display = ('name', 'created_at')
    search_fields = ('name',)
    
   
    list_filter_sheet = False

@admin.register(Contact)
class ContactAdmin(ModelAdmin):
    list_display = ('name', 'phone_number', 'group', 'status', 'date_added')
    list_filter = ('status', 'group')
    search_fields = ('name', 'phone_number')
    
   
    list_display_relations = ('name',)
    
 
    list_filter_submit = True 

@admin.register(MessageTemplate)
class MessageTemplateAdmin(ModelAdmin):
    list_display = ('name', 'category', 'status', 'created_at')
    list_filter = ('status', 'category')
    search_fields = ('name', 'content')

@admin.register(Campaign)
class CampaignAdmin(ModelAdmin):
    list_display = ('name', 'status', 'sent_at', 'total_sent', 'total_delivered', 'total_read')
    list_filter = ('status',)
    search_fields = ('name',)

@admin.register(CompanySettings)
class CompanySettingsAdmin(ModelAdmin):
    list_display = ('company_name', 'admin_email', 'timezone')
