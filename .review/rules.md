# Review rules — Neural Atlas

A portfolio site with no money path, so the rules are short on purpose.

## 1. No personal data or secrets in client code (SECRET_EXPOSURE)
No phone number, no private email beyond the one he chose to publish, no API key,
no token in the bundle or in a committed file.

## 2. Every link and project reference resolves (OTHER_LOGIC)
Project links, repo URLs and screenshots must point at something that exists.
A link to a private or deleted repo is a defect: it 404s for a recruiter.

## 3. Claims stay true (OTHER_LOGIC)
Project descriptions state AI assistance where it applies and never claim
professional experience or metrics that did not happen.

## 4. Arabic and English both render (OTHER_LOGIC)
`lang` and `dir` are set correctly, and a layout change does not break the Arabic
direction or the mobile breakpoint.
