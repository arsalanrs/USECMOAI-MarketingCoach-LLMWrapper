# n8n Workflow Examples for StrategyBot

This directory contains example n8n workflows that can be imported into your n8n instance to automate various StrategyBot events.

## Setup Instructions

1. **Install n8n**: Follow the [n8n installation guide](https://docs.n8n.io/hosting/installation/)
2. **Import Workflows**: Import the JSON files from this directory into your n8n instance
3. **Configure Webhooks**: Update the webhook URLs in your StrategyBot configuration
4. **Set API Keys**: Configure your API keys for external services (email, Slack, etc.)

## Available Workflows

### 1. Session Created Workflow (`session-created.json`)
**Trigger**: When a new strategy session is created
**Actions**:
- Send welcome email to user
- Log session creation to analytics
- Create follow-up reminder

### 2. Session Completed Workflow (`session-completed.json`)
**Trigger**: When a strategy session reaches 100% completion
**Actions**:
- Send congratulations email with summary
- Generate PDF report
- Share results to Slack channel
- Create follow-up task in project management tool

### 3. Progress Reminder Workflow (`progress-reminder.json`)
**Trigger**: When session is inactive for 24+ hours
**Actions**:
- Send reminder email
- Create calendar reminder
- Update user engagement metrics

### 4. Tool Completed Workflow (`tool-completed.json`)
**Trigger**: When specific marketing tools are completed
**Actions**:
- Send tool-specific follow-up
- Update progress tracking
- Trigger next recommended tool

### 5. Report Generation Workflow (`report-generation.json`)
**Trigger**: Manual or automatic report generation
**Actions**:
- Generate comprehensive strategy report
- Convert to PDF/Word format
- Email report to user
- Store in cloud storage

## Webhook Endpoints

Configure these webhook URLs in your n8n instance:

- **StrategyBot Events**: `/webhook/strategybot`
- **Notifications**: `/webhook/notifications`
- **Reports**: `/webhook/reports`

## Environment Variables

Set these environment variables in your n8n instance:

```bash
# Email Configuration
SMTP_HOST=your-smtp-host
SMTP_PORT=587
SMTP_USER=your-email@domain.com
SMTP_PASS=your-email-password

# Slack Configuration
SLACK_BOT_TOKEN=xoxb-your-slack-bot-token
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/your/webhook/url

# Google Drive (for report storage)
GOOGLE_DRIVE_CLIENT_ID=your-google-client-id
GOOGLE_DRIVE_CLIENT_SECRET=your-google-client-secret

# Analytics
GOOGLE_ANALYTICS_TRACKING_ID=GA-XXXXXXXXX
```

## Customization

Each workflow can be customized to fit your specific needs:

1. **Modify Triggers**: Change the webhook payload structure
2. **Add Actions**: Include additional automation steps
3. **Update Templates**: Customize email and notification templates
4. **Configure Integrations**: Add more third-party service integrations

## Testing

Use the test payloads provided in each workflow file to test your automation:

```json
{
  "event": "session_created",
  "sessionId": "test-session-123",
  "userId": "test-user-456",
  "data": {
    "toolId": "vision-mapper",
    "sessionName": "Test Strategy Session",
    "createdAt": "2024-01-20T10:00:00Z"
  },
  "timestamp": "2024-01-20T10:00:00Z"
}
```

## Support

For questions about these workflows or n8n integration:
- Check the [n8n documentation](https://docs.n8n.io/)
- Review the StrategyBot API documentation
- Contact support for custom workflow development


