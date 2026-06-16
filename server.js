const http = require('http');
const url = require('url');
const crypto = require('crypto'); // Added to generate realistic dynamic headers

const PORT = process.env.PORT || 3000;
const VALID_API_KEY = 'DG-292-8f7c4a91b3e6d205a9c84f12';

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

We are contacting you today to provide an important update regarding your account security configurations and our ongoing fraud prevention protocols. This notification serves as a confidential reminder and a comprehensive overview of how [Company Name] manages data protection, account verification, incident reporting, and logistical operations. We periodically send this information to all active users to ensure operational transparency, confirm that your communication preferences are accurate, and verify that your personal details remain safe. Please review the following operational details carefully, as they govern how our customer support team interacts with your profile and processes your active requests.

Verification Procedures And Authentication Protocols:

Our systems require periodic verification to maintain strict regulatory compliance and protect your digital identity. When you log into your profile, our infrastructure performs a routine audit of your access location, network routing, and device footprint. If our system detects an unrecognized device or unusual behavioral patterns, you will receive an automated alert asking you to confirm your identity. We strongly encourage all users to enable two-factor authentication, frequently referred to as multi-factor authentication or MFA. Utilizing MFA adds a necessary layer of proactive protection against unauthorized access attempts and potential data breach scenarios.

If you need to update your password, the process must be initiated directly through the secure portal on our primary domain. [Your Company Name] maintains rigorous password hashing and encryption standards for all stored credentials. We do not store your passwords in plain text, meaning our customer service representatives cannot retrieve, view, or verbally confirm your current password under any circumstances. Any request to bypass standard authentication workflows will be automatically denied by our system architecture.

Recognizing Phishing And Suspicious Communications:

Because email deliverability relies heavily on standardized configurations, malicious actors often attempt to mimic official corporate communications. Phishing campaigns are meticulously designed to deceive you into revealing sensitive information. We ask that you remain vigilant when reviewing any message that claims to be from [Company Name].

We will never ask you for sensitive information such as your credit card number, expiry date, CVV, or full personal identification numbers via email. If you receive a message requesting direct payment outside of our standard encrypted checkout portal, or asking you to reply directly with your password, please treat it as highly suspicious. You should forward any such fraudulent correspondence directly to our security incident team for immediate analysis. By reporting these attempts, you assist our proactive efforts to identify system vulnerability points and issue broader network warnings to our user base.

Order Logistics And Fraud Protection:

Fraud prevention extends beyond digital logins and directly impacts how we process your physical orders. When an order is placed, our system cross-references your selected shipping address with your historical delivery data. If an address modification occurs shortly after a password reset or email update, our processing center may place a temporary hold on the outbound shipment. We implement this delay specifically to prevent unauthorized interception of your purchased goods.

During this hold period, our customer support team will send a notification to your primary inbox requesting that you verify the tracking destination. You will have a defined window of eligibility to approve the address change before the transaction is automatically cancelled and a full refund is issued back to the original payment method. We recognize that delayed shipping can be temporarily disruptive, but these verification steps are essential to our dispute resolution framework and overall consumer protection policy.

Returns Processing And Refund Eligibility:

With regards to inbound logistics, we maintain equally strict operational protocols. When you initiate a return, the tracking number generated is tied directly to your account profile. Upon arrival at our processing facility, the returned merchandise undergoes a physical audit to confirm conformance with our return policies.

Once the audit is complete and the items are verified, the refund processing phase begins. Please note that regulatory banking rules dictate how quickly a refund appears on your financial ledger. If there is a dispute regarding the condition of a returned item, or if a package is marked as delivered by the carrier but is absent from our receiving log, our dispute resolution team will open an official inquiry. You will receive sequential communications detailing the status of the investigation until a final resolution is reached.

Privacy Policy And Data Retention:

Your privacy is a fundamental component of our operational model. The data we collect is utilized strictly for processing transactions, managing return logistics, and maintaining service deliverability. [Company Name] adheres to rigorous regulatory guidelines regarding data retention. We only keep your historical transaction records, shipping manifests, and communication logs for as long as legally required for financial auditing, tax processing, and dispute compliance.

Once the designated retention period expires, your personally identifiable information undergoes secure deletion or anonymization. If you wish to request an early audit of your stored data, or if you want to exercise your right to erasure under applicable compliance frameworks, you may submit a formal request through the privacy configurations menu in your account settings.

Inbox Configurations And Message Deliverability:

To ensure you receive every critical update, including order tracking updates, policy changes, and security alerts, please verify your inbox configurations. Adding our official sending domain to your safe senders list prevents our necessary communications from being inadvertently routed to your spam folder or isolated by strict email filtering rules.

If you notice a sudden cessation of transactional emails from [Your Company Name], it may indicate a synchronization error or a bounced message flag on our external routing servers. In such cases, logging in to confirm your contact details will usually reset your deliverability status and resume normal operational notifications.

Accessibility Accommodations And Conformance:

We recognize that standard verification processes and communication formats must be functional for all individuals. [Company Name] is dedicated to digital accessibility and continuous conformance with established web accessibility guidelines. If you utilize screen readers or other assistive technologies and encounter barriers while navigating our multi-factor authentication prompts or privacy policy documentation, we have dedicated accommodations available.

Users requiring alternative verification methods or specialized notification formats may contact our accessibility support desk to establish a customized, secure authentication workflow. We evaluate every accommodation request carefully to ensure it meets our strict security standards while providing an equitable and accessible user experience.

We appreciate your time in reviewing this extensive information. Maintaining a secure operational environment requires continuous cooperation, and we are dedicated to providing you with the necessary tools, information, and support to manage your profile safely.

Sincerely,

The [Company Name] Security And Operations Team`;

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
