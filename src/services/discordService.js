// Discord Webhook ile bildirim gönderme (Bot olmadan da çalışır)

export const sendDiscordNotification = async (webhookUrl, message) => {
  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        embeds: [{
          title: message.title,
          description: message.description,
          color: message.color || 6737151,
          fields: message.fields || [],
          timestamp: new Date().toISOString()
        }]
      })
    });

    if (!response.ok) {
      throw new Error('Webhook gönderimi başarısız');
    }

    return true;
  } catch (error) {
    console.error('Discord webhook hatası:', error);
    return false;
  }
};

// Webhook URL'i .env dosyasına ekle:
// VITE_DISCORD_WEBHOOK_URL=your_webhook_url_here
