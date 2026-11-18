<?php

namespace App\Mail\Transport;

use Illuminate\Support\Facades\Http;
use RuntimeException;
use Symfony\Component\Mailer\SentMessage;
use Symfony\Component\Mailer\Transport\AbstractTransport;
use Symfony\Component\Mime\Email;

final class PlunkTransport extends AbstractTransport
{
    protected function doSend(SentMessage $message): void
    {
        $email = $message->getOriginalMessage();

        if (! $email instanceof Email) {
            throw new RuntimeException('Plunk can only send rendered email messages.');
        }

        $key = config('services.plunk.key');
        $baseUrl = config('services.plunk.url');
        $sender = $email->getFrom()[0] ?? null;
        $recipients = $message->getEnvelope()->getRecipients();
        $recipient = count($recipients) === 1 ? $recipients[0] : null;
        $htmlBody = $email->getHtmlBody();
        $textBody = $email->getTextBody();
        $body = is_string($htmlBody) ? $htmlBody : (is_string($textBody) ? nl2br(e($textBody)) : null);

        if (! is_string($key) || trim($key) === ''
            || ! is_string($baseUrl) || filter_var($baseUrl, FILTER_VALIDATE_URL) === false
            || parse_url($baseUrl, PHP_URL_SCHEME) !== 'https'
            || $sender === null || filter_var($sender->getAddress(), FILTER_VALIDATE_EMAIL) === false
            || $recipient === null || filter_var($recipient->getAddress(), FILTER_VALIDATE_EMAIL) === false
            || ! is_string($email->getSubject()) || trim($email->getSubject()) === ''
            || ! is_string($body) || trim($body) === '') {
            throw new RuntimeException('Plunk email delivery is not configured with a valid message and sender.');
        }

        if ($email->getCc() !== [] || $email->getBcc() !== [] || $email->getAttachments() !== []) {
            throw new RuntimeException('Plunk authentication email messages cannot include copied recipients or attachments.');
        }

        $payload = [
            'to' => $recipient->getAddress(),
            'subject' => $email->getSubject(),
            'body' => $body,
            'from' => $sender->getAddress(),
        ];

        $replyTo = $email->getReplyTo()[0] ?? null;

        if ($replyTo !== null) {
            $payload['reply'] = $replyTo->getAddress();
        }

        $response = Http::withToken($key)
            ->acceptJson()
            ->connectTimeout((int) config('services.plunk.connect_timeout', 3))
            ->timeout((int) config('services.plunk.timeout', 8))
            ->post(rtrim($baseUrl, '/').'/v1/send', $payload);

        if (! $response->successful() || $response->json('success') !== true) {
            throw new RuntimeException('Plunk did not accept the authentication email.');
        }
    }

    public function __toString(): string
    {
        return 'plunk';
    }
}
