# botxd

Discord.js v14 ile yazılmış moderasyon botu. Slash komutları, mute/ban kayıtları, yetkili sistemi, kurallar doğrulaması ve MongoDB kullanır.

## Özellikler

- Ban, kick, mute, vmute, uyarı ve sicil
- Rol verme/alma, kanal kilitleme, yavaş mod, mesaj silme
- Yetkili rol ve kullanıcı yönetimi
- Kurallar mesajına emoji ile doğrulama
- Hoş geldin, çıkış ve boost logları
- Spotify aktivite kartı
- Setup paneli

## Kurulum

1. [Node.js 18+](https://nodejs.org/) ve MongoDB kur.
2. Bu depoyu indir.
3. `config.example.json` dosyasını `config.json` olarak kopyala.
4. [Discord Developer Portal](https://discord.com/developers/applications) üzerinden bot tokenini alıp `config.json` içine yaz.
5. Bot için şu ayrıcalıklı intentleri aç:
   - Server Members Intent
   - Message Content Intent
   - Presence Intent
6. Bağımlılıkları yükle ve botu başlat:

```bash
npm install
npm start
```

Windows’ta `start.bat` da kullanılabilir.

`config.json` gizli kalır; depoya ekleme.

## Yapılandırma

| Alan | Ne işe yarar |
| --- | --- |
| `token` | Discord bot tokeni |
| `prefix` | Eski prefix, slash komutları asıl yoldur |
| `mongoURL` | MongoDB bağlantısı |
| `playingMessage` | Bot durumu |
| `owners` | Ek bot sahibi ID’leri |
| `staffRoles` | Başlangıç yetkili rol ID’leri |
| `watchUserId` | İzlenecek kullanıcının ID’si |
| `watchChannelId` | İzleme kanalı, boşsa setup’tan gelir |

Sunucuda `/setup` ile kanallar, mute rolleri ve loglar ayarlanır.

## Lisans

MIT
