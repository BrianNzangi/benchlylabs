<?php

namespace Database\Seeders;

use App\Enums\ContentStatus;
use App\Models\Page;
use Illuminate\Database\Seeder;

class LegalPageSeeder extends Seeder
{
    public function run(): void
    {
        $pages = [
            [
                'title' => 'Terms of use',
                'slug' => 'terms-of-use',
                'excerpt' => 'The rules for using Benchly Labs’ free browser-based PDF and document tools.',
                'seo_title' => 'Terms of Use | Benchly Labs',
                'seo_description' => 'Read the terms that apply when you use Benchly Labs’ browser-based PDF and document tools.',
                'body' => <<<'MARKDOWN'
_Benchly Labs provides free browser-based PDF tools. These terms explain what you can expect from the service and what we expect from you._

**Last updated:** 14 November 2026

## 1. Who we are

Benchly Labs is a trading name of Brnships, a sole proprietorship based in Westlands, Nairobi, Kenya. In these terms, "Benchly", "we", "us" and "our" refer to Brnships trading as Benchly Labs. We operate this website and the PDF tools available on it. These terms apply to every tool and page on the site. By using the site, you agree to them. If you do not agree, please do not use the service.

## 2. The service

Our tools help you merge, split, compress, convert, edit, secure, and recognize text in PDF files. They work in a modern web browser and do not require an account.

The tools are free to use at the time of writing. The service is supported by advertising, which may appear alongside the tools or content. Display advertising may be served by Google AdSense, and some placements may contain affiliate or sponsored creatives supplied through AWIN or configured directly by us. Sponsored and affiliate placements are labelled. We do not endorse advertised products or services and are not responsible for the advertisers' content, products, or practices; any dealings you have with an advertiser are between you and that advertiser. If you follow an affiliate link, the advertiser or network may record the referral. See the Privacy Policy for how advertising data and consent are handled.

File detection happens in your browser. A file is uploaded only when you choose a tool and continue. Server-processed files are handled in private temporary storage and are deleted automatically; the current retention period is 60 minutes, after which a scheduled cleanup removes expired files. Download anything you need before it expires.

## 3. Availability and changes

The service is provided "as is" and "as available". We may add, change, limit, suspend, or discontinue any tool or feature at any time. We do not guarantee that a tool will always be available, that processing will always succeed, or that output will be accurate or suitable for a particular purpose.

Each tool shows its own file-size and page limits before processing starts. Those limits may change.

## 4. Your responsibilities

You are responsible for the files you use. By uploading a file, you confirm that:

- you have the right to use and process it;
- doing so does not infringe anyone else's rights, including copyright, privacy, or confidentiality rights; and
- the content is lawful.

You must not use the service to process illegal, harmful, abusive, or infringing material, to distribute malware, to attempt to disrupt or bypass the service or its limits, or to run automated or bulk operations without our written permission.

You must not resell, sublicense, or embed the tools in another product or website without our written permission.

## 5. Sensitive information

The tools are intended for general PDF work. If you process health records, legal files, financial data, or other information subject to confidentiality or professional obligations, you are responsible for confirming that using an online service is appropriate and lawful. Do not upload material you are not permitted to share with a service provider.

## 6. Checking results

PDF processing can occasionally produce unexpected output. You are responsible for reviewing any file you create or download before relying on it. Do not use the output as legally binding evidence without independent verification.

## 7. Your files and our rights

You keep ownership of your files. You give us permission to process a file only for the purpose of providing the tool you requested and for the time needed to do so.

The website, brand, design, text, and software are owned by Benchly Labs or its licensors. You may use the tools for their intended purpose, but you may not copy, modify, or redistribute the service itself.

## 8. Third-party links

The site may link to third-party websites. We are not responsible for their content or privacy practices.

## 9. Liability

To the maximum extent permitted by law, the service is provided without warranties of any kind, and we are not liable for indirect, incidental, or consequential losses, lost data, or losses arising from reliance on a tool's output.

Nothing in these terms excludes liability for fraud, for death or personal injury caused by negligence, or for any other liability that cannot lawfully be excluded.

## 10. Suspension and termination

We may suspend or block access if we reasonably believe the service is being misused, is being used unlawfully, or poses a risk to the service or to others.

## 11. Changes to these terms

We may update these terms from time to time. The "Last updated" date at the top shows when the current version took effect. If you continue to use the service after a change, you accept the updated terms.

## 12. Governing law

These terms are governed by the laws of Kenya. The courts of Nairobi, Kenya have jurisdiction, subject to any mandatory consumer protections that apply in your country.

## 13. Contact

Questions about these terms? Email [privacy@benchlylabs.com](mailto:privacy@benchlylabs.com) or message us on X at [@brnships](https://x.com/brnships).
MARKDOWN,
            ],
            [
                'title' => 'Privacy policy',
                'slug' => 'privacy-policy',
                'excerpt' => 'What Benchly Labs collects, how files are handled, and the choices you have.',
                'seo_title' => 'Privacy Policy | Benchly Labs',
                'seo_description' => 'Learn how Benchly Labs handles files, analytics, cookies, and personal information.',
                'body' => <<<'MARKDOWN'
_This policy explains what Benchly Labs does with information when you use our PDF tools._

**Data controller:** Brnships, trading as Benchly Labs, Westlands, Nairobi, Kenya.
**Contact:** [privacy@benchlylabs.com](mailto:privacy@benchlylabs.com)

**Last updated:** 14 November 2026

## 1. The short version

- You do not need an account to use the public tools.
- The service is free and supported by advertising.
- File detection happens in your browser.
- A file is uploaded only when you choose a tool and continue.
- Uploaded files are processed in private temporary storage and deleted automatically.
- We do not sell your data or share your files with advertisers.

## 2. Files you choose

When you select a file, your browser reads the first few bytes to identify its type. This happens on your device and does not send the file anywhere.

If you continue to a server-based tool, the file and the result are stored temporarily so the tool can process it and you can download it. The current retention period is 60 minutes, after which a scheduled cleanup removes expired files. We do not use file contents or filenames for analytics, advertising, or model training.

## 3. Information we collect automatically

Like most websites, our hosting infrastructure may record standard server logs, including your IP address, browser type, device information, timestamps, requested URLs, and error details. We use this information to keep the service secure, diagnose problems, and prevent abuse.

We also record limited tool analytics: the tool used, its category, whether processing succeeded or failed, processing time, and whether a download was delivered. These records do not include file contents, filenames, or document metadata. Analytics records are kept for up to 400 days and then removed by a scheduled cleanup.

If you use the contact form, we store the name, email address, subject, and message you provide so we can read and answer your request. Contact messages are kept for up to 12 months and are then removed by a scheduled cleanup. They are not used for advertising or analytics, and they do not include your IP address, browser, or device details.

## 4. Administrator accounts

The public tools do not require an account. Benchly Labs administrators may sign in to a separate admin area. For administrators, we process account details such as name, email address, a hashed password, session information, and records of administrative actions such as plan grants. This information is used to operate and secure the admin area.

## 5. Cookies

We use cookies and similar storage that are necessary for the site to work, including session and cross-site request forgery (CSRF) protection cookies. These do not track you across other websites.

When advertising is enabled, our advertising partners — including Google AdSense and AWIN — may also set cookies or similar technologies, and may use device identifiers, to display, limit, and measure ads, and to attribute affiliate referrals. Where required by law, we ask for consent before setting non-essential advertising cookies and before loading ad storage. Our consent controls use Google Consent Mode v2.

You can change or withdraw your choices at any time using the “Cookie settings” control in the footer, or through your browser and device settings. You can also manage personalised advertising through [Google Ads Settings](https://adssettings.google.com/) and opt out of participating networks through [Your Online Choices](https://www.youronlinechoices.com/).

## 6. Advertising

The public tools are free because the site is supported by advertising.

When ads are enabled, our advertising partners may collect information such as your IP address, approximate location derived from your IP address, device and browser information, the pages you visit, and your interactions with ads. They use this information to display, limit, and measure ads and, where you have consented, to personalize them.

Display advertising may be served by Google AdSense. Some placements are managed by us and may contain affiliate creatives supplied by AWIN. Clicking an affiliate or sponsored creative takes you through a redirect on our site to the advertiser's destination, and the network records the referral; we count clicks in aggregate only. We do not control the cookies or technologies advertising partners use, and their own privacy policies apply.

We do not share your uploaded files, filenames, or document contents with advertisers. We do not sell personal information. You can manage personalized advertising through your browser, your device settings, [Google Ads Settings](https://adssettings.google.com/), and [Your Online Choices](https://www.youronlinechoices.com/), and you can withdraw consent at any time through the “Cookie settings” control in the footer.

## 7. How we use information

We use information to provide and operate the tools, process your requests, deliver results, keep the service secure, troubleshoot problems, prevent abuse, understand aggregate usage, measure advertising performance, and comply with legal obligations.

## 8. Legal bases

Where data protection law requires a legal basis, we rely on:

- **Performance of a service you requested** — to process your file and provide the result.
- **Legitimate interests** — to secure the service, prevent abuse, and understand aggregate usage.
- **Consent** — where we ask for it, for example for personalized advertising and optional cookies.
- **Legal obligation** — where we must retain or disclose information by law.

## 9. Sharing

We share information only with service providers who help us host and operate the service, and with advertising partners when ads are enabled and you have consented where required. We share only what is needed for those purposes, and service providers are required to protect it. We may also disclose information if required by law or to protect the service, our users, or others. We do not sell personal information.

## 10. Retention

- **Uploaded files and results:** automatically removed after the 60-minute retention period by a scheduled cleanup.
- **Tool analytics:** up to 400 days.
- **Contact messages:** up to 12 months after receipt, then deleted by a scheduled cleanup. Messages you delete from the admin inbox are removed immediately.
- **Server logs:** only as long as needed for security, troubleshooting, and legal obligations.
- **Administrator records:** while the account exists and as required for audit or legal purposes.

## 11. International transfers

Our service providers may process information in countries other than yours. Where required, we use appropriate safeguards for those transfers.

## 12. Security

We use HTTPS, private temporary storage, access controls, and automatic cleanup. No service can guarantee perfect security, so please avoid uploading files you would not be comfortable sending to an online service.

## 13. Your rights

Depending on where you live, you may have the right to access, correct, delete, restrict, or object to the processing of your personal information, and to request a copy of it. You may also withdraw consent where processing is based on consent.

To make a request, email [privacy@benchlylabs.com](mailto:privacy@benchlylabs.com). You may also complain to your local data protection authority.

## 14. Children

The service is not directed at children under 16, and we do not knowingly collect their personal information. Please do not upload a child's information unless you are authorised to do so.

## 15. Changes to this policy

We may update this policy from time to time. The "Last updated" date at the top shows the current version. Material changes will be reflected on this page.

## 16. Contact

For privacy questions or requests, email [privacy@benchlylabs.com](mailto:privacy@benchlylabs.com) or message us on X at [@brnships](https://x.com/brnships).
MARKDOWN,
            ],
        ];

        foreach ($pages as $page) {
            Page::query()->updateOrCreate(
                ['slug' => $page['slug']],
                $page + ['status' => ContentStatus::Published, 'published_at' => now()],
            );
        }
    }
}
