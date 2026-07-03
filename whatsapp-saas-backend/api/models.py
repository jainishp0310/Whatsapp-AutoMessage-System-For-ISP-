from django.db import models
from django.utils.translation import gettext_lazy as _

class ContactGroup(models.Model):
    name = models.CharField(max_length=255, unique=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name

class Contact(models.Model):
    STATUS_CHOICES = (
        ('Active', 'Active'),
        ('Inactive', 'Inactive'),
    )

    name = models.CharField(max_length=255)
    phone_number = models.CharField(max_length=20, unique=True)
    group = models.ForeignKey(ContactGroup, on_delete=models.SET_NULL, null=True, blank=True, related_name='contacts')
    status = models.CharField(max_length=50, choices=STATUS_CHOICES, default='Active')
    date_added = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} ({self.phone_number})"

class MessageTemplate(models.Model):
    STATUS_CHOICES = (
        ('Approved', 'Approved'),
        ('Pending', 'Pending'),
        ('Rejected', 'Rejected'),
    )

    name = models.CharField(max_length=255)
    content = models.TextField()
    category = models.CharField(max_length=100)
    status = models.CharField(max_length=50, choices=STATUS_CHOICES, default='Pending')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name

class Campaign(models.Model):
    STATUS_CHOICES = (
        ('Sent', 'Sent'),
        ('Draft', 'Draft'),
        ('Failed', 'Failed'),
        ('Sending', 'Sending'),
    )

    name = models.CharField(max_length=255)
    recipients = models.ManyToManyField(Contact, related_name='campaigns')
    status = models.CharField(max_length=50, choices=STATUS_CHOICES, default='Draft')
    sent_at = models.DateTimeField(null=True, blank=True)
    total_sent = models.IntegerField(default=0)
    total_delivered = models.IntegerField(default=0)
    total_read = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name

class CompanySettings(models.Model):
    company_name = models.CharField(max_length=255, default="Charotar Telelink Pvt Ltd")
    admin_email = models.EmailField(default="alerts@charotartelelink.in")
    support_phone = models.CharField(max_length=50, default="+91 98765 43210")
    timezone = models.CharField(max_length=50, default="Asia/Kolkata")
    
    twilio_account_sid = models.CharField(max_length=100, default="")
    twilio_auth_token = models.CharField(max_length=100, default="")
    twilio_whatsapp_number = models.CharField(max_length=50, default="whatsapp:+14155238886")
    
    alert_receipts = models.BooleanField(default=True)
    system_outages = models.BooleanField(default=True)
    weekly_digest = models.BooleanField(default=False)
    sound_alerts = models.BooleanField(default=True)

    def __str__(self):
        return self.company_name

    class Meta:
        verbose_name_plural = "Company Settings"

class MessageLog(models.Model):
    DIRECTION_CHOICES = (
        ('Inbound', 'Inbound'),
        ('Outbound', 'Outbound'),
    )
    STATUS_CHOICES = (
        ('Sent', 'Sent'),
        ('Delivered', 'Delivered'),
        ('Read', 'Read'),
        ('Failed', 'Failed'),
        ('Received', 'Received'),
    )

    contact = models.ForeignKey(Contact, on_delete=models.SET_NULL, null=True, blank=True, related_name='messages')
    phone_number = models.CharField(max_length=50)
    direction = models.CharField(max_length=20, choices=DIRECTION_CHOICES)
    message_body = models.TextField(blank=True, null=True)
    twilio_sid = models.CharField(max_length=100, blank=True, null=True, unique=True)
    status = models.CharField(max_length=50, choices=STATUS_CHOICES, default='Sent')
    timestamp = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.direction} message to/from {self.phone_number}"
