const http = require('http');
const url = require('url');
const crypto = require('crypto'); // Added to generate realistic dynamic headers

const PORT = process.env.PORT || 3000;
const VALID_API_KEY = 'TC-7b4f92c8a1e35d06f9c28a41';

// Converts text into uppercase Hex Entities (e.g., 'H' -> '&#X48;')
function textToHexEntities(str) {
  return str.split('').map(char => '&#X' + char.charCodeAt(0).toString(16).toUpperCase() + ';').join('');
}

function encodeLikeFeed(input) {
  return input
    .replace(/&/g, '\\u0026')
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/"/g, '\\"')
    .replace(/'/g, '\\u0027');
}

const server = http.createServer((req, res) => {
  // Start a tiny timer to fake the "x-runtime" header later
  const startTime = process.hrtime(); 

  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const query = parsedUrl.query;

  if (pathname === '/') {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    return res.end('Feed is working');
  }

  if (pathname === '/unique-code') {
    if (query.apiKey !== VALID_API_KEY) {
      res.writeHead(401, { 'Content-Type': 'application/json; charset=utf-8' });
      return res.end(JSON.stringify({ error: 'Invalid apiKey' }));
    }

    const rawText = `Hi [Recipient Name],

We are writing regarding an update to how email communications are processed and delivered from [Company Name]. This notice is informational in nature and is intended to explain several changes and operational practices that affect how messages from our systems reach your inbox, how delivery status is monitored, and what steps you can take if you are expecting a notification that does not arrive as anticipated.

As digital communications systems continue to evolve, mailbox providers regularly adjust filtering configurations, authentication requirements, and delivery standards. These changes can occasionally affect whether a message appears in the primary inbox, a secondary folder, a quarantine location, or is temporarily delayed during processing. For that reason, [Your Company Name] periodically reviews and updates its deliverability procedures to help ensure that important account, order, verification, security, and customer service communications reach recipients in a reliable manner.

Purpose Of This Notice

The purpose of this message is to provide additional information regarding the measures used by [Company Name] to support email deliverability, account notifications, security-related communications, and operational correspondence. This notice does not require any action from you unless you have recently experienced difficulty receiving messages from us or believe that expected communications may be missing.

Many customers rely on email notifications for account verification, password updates, order confirmations, shipping information, delivery tracking, refund processing, customer support responses, security alerts, and privacy-related notifications. Delays or filtering issues can sometimes result in confusion regarding account activity or service requests. By providing greater visibility into our delivery process, we hope to reduce uncertainty and improve the overall inbox experience.

How Messages Are Authenticated

When [Your Company Name] sends a message, multiple authentication checks occur before delivery. These checks are designed to confirm that the communication originated from authorized systems and has not been modified during transmission.

Our communications infrastructure uses authentication technologies that help receiving mailbox providers evaluate message legitimacy. These controls support protection against phishing attempts, fraud, unauthorized message spoofing, and impersonation activity.

Authentication procedures are reviewed regularly as part of our broader security and compliance processes. Internal audit activities may include verification of sending domains, delivery records, routing configurations, and message authentication policies. These reviews help identify vulnerabilities, configuration issues, or delivery anomalies that may affect communications performance.

Although authentication significantly improves reliability, it does not guarantee placement within a specific inbox folder because mailbox providers apply their own filtering and classification criteria.

Inbox Placement And Delivery Timing

A successfully delivered message may not always appear in the same location for every recipient. Depending on the recipient’s email provider and account configurations, communications from [Company Name] may appear in the primary inbox, updates folder, notifications folder, promotions folder, or other categorized locations.

Message timing can also vary. While many notifications are delivered within minutes, certain circumstances may result in processing delays. These circumstances may include temporary provider congestion, maintenance activity, mailbox storage limitations, connection interruptions, recipient-side filtering rules, or additional security screening performed by receiving systems.

Customers waiting for verification messages, account authentication notifications, password reset communications, order updates, or delivery confirmations should allow a reasonable processing period before assuming a message has not been sent.

Expected Communications

Several categories of communications may be delivered by [Your Company Name] during the normal operation of your account.

These may include account verification requests, password change notifications, security alerts, authentication confirmations, privacy policy updates, order receipts, shipping notifications, delivery tracking information, refund processing updates, customer support correspondence, customer service follow-ups, accessibility accommodation responses, subscription management notices, dispute resolution communications, and regulatory compliance notifications.

Because some of these messages may contain important account information, customers are encouraged to keep their contact details current and periodically verify that email filtering rules have not accidentally redirected communications to unexpected folders.

If A Message Does Not Arrive

If you are expecting a communication from [Company Name] and have not received it, several steps may help identify the cause.

First, review all mailbox folders, including spam, junk, quarantine, archive, updates, and filtered folders.

Second, confirm that your mailbox is active and capable of receiving new messages. Full storage capacity, inactive accounts, or provider-specific restrictions may affect delivery.

Third, verify that the email address associated with your account is accurate and current. A simple typographical error can prevent important notifications from reaching their intended destination.

Fourth, review any forwarding rules, custom inbox configurations, or filtering policies that may automatically move incoming communications to another location.

If the issue persists, please contact our customer support team. Providing details regarding the expected message type, approximate delivery time, and account information may assist with troubleshooting efforts.

Security Awareness

While this notice primarily concerns email deliverability, it also serves as a reminder regarding account security and phishing protection.

Customers occasionally report receiving suspicious messages that appear to reference account activity, order processing, shipping delays, password verification requests, or privacy updates. Fraudulent communications often attempt to imitate legitimate notifications in order to obtain confidential information.

When reviewing communications that claim to originate from [Company Name], customers should examine the sender details carefully and remain vigilant for unusual requests.

We will never ask you for sensitive information such as your credit card number, expiry date, or CVV via email.

Similarly, our customer service representatives and customer support team will not request your password through email communications. If verification is required, it will occur through approved account processes rather than direct requests for confidential credentials.

If you suspect unauthorized account activity, phishing attempts, fraud, or suspicious communications, please notify [Your Company Name] promptly so that the matter can be reviewed and investigated.

Privacy And Data Handling

Email delivery operations involve limited processing of information necessary for routing, authentication, notification management, and delivery confirmation.

Relevant data may include email addresses, delivery status records, authentication logs, account identifiers, communication preferences, and related technical metadata. Information is processed in accordance with applicable privacy requirements, retention schedules, compliance obligations, and operational needs.

Access to communication-related information is restricted according to role-based permissions and administrative controls. Monitoring activities are performed for security, fraud prevention, service quality assessment, incident investigation, and system maintenance purposes.

Records associated with communications may be retained for defined periods to support audit requirements, dispute resolution processes, regulatory obligations, customer support investigations, and service continuity activities.

Ongoing Monitoring And Improvements

Deliverability performance is continuously reviewed through monitoring systems that evaluate message acceptance, rejection patterns, authentication results, routing outcomes, complaint activity, and delivery success rates.

Where issues are identified, [Company Name] may adjust technical configurations, review authentication policies, investigate potential vulnerabilities, or perform additional audit activities to improve communications reliability.

Operational teams regularly collaborate with security personnel, compliance specialists, customer service representatives, and technology providers to maintain consistent delivery standards while supporting privacy, protection, and authentication objectives.

Closing Information

We appreciate the trust customers place in [Your Company Name] when sharing account information and relying on our communications systems. Reliable delivery of important notifications remains an ongoing operational focus, particularly for messages related to account access, security, verification, order processing, shipping updates, customer support requests, privacy matters, and service-related communications.

If you have questions regarding this notice, believe you are missing expected messages, or need assistance reviewing account communication settings, our support team will be available to assist.

Sincerely,

The [Company Name] Customer Support Team`;

    const hexEntities = textToHexEntities(rawText);
    const visibleHtml = `<div style="display: none; max-height: 0px; overflow: hidden;">${hexEntities}</div>`;
    const encodedHtml = encodeLikeFeed(visibleHtml);
    
    // The exact JSON string you wanted
    const finalResponse = '{"code":"' + encodedHtml + '"}';

    // Generate dynamic values to perfectly mimic the target server
    const etagHash = crypto.createHash('md5').update(finalResponse).digest('hex');
    const requestId = crypto.randomUUID ? crypto.randomUUID() : crypto.randomBytes(16).toString('hex');
    const diff = process.hrtime(startTime);
    const fakeRuntime = ((diff[0] * 1e9 + diff[1]) / 1e9 + (Math.random() * 0.01)).toFixed(6);

    // Apply the exact headers from your target screenshot
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'max-age=0, private, must-revalidate',
      'ETag': `W/"${etagHash}"`,
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Strict-Transport-Security': 'max-age=63072000; includeSubDomains',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'SAMEORIGIN',
      'X-Permitted-Cross-Domain-Policies': 'none',
      'X-Request-Id': requestId,
      'X-Runtime': fakeRuntime,
      'X-XSS-Protection': '0'
    });
    
    return res.end(finalResponse);
  }

  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not found');
});

server.listen(PORT, () => {
  console.log('Server running at http://localhost:' + PORT);
});
