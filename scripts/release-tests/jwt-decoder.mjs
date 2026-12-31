export const cases = [
  {
    kind: 'normal',
    name: 'decode sample HS256 JWT and inspect header, claims, and expiry',
    async run({ page, check, capture }) {
      await page.locator('#jwt-sample').click();
      await page.waitForSelector('#jwt-payload-card', { state: 'visible' });
      await capture?.('input', page.locator('#jwt-input'));

      const algText = (await page.locator('#jwt-alg').innerText()).trim();
      const headerText = (await page.locator('#jwt-header').innerText()).trim();
      const payloadText = (await page.locator('#jwt-payload').innerText()).trim();
      const expText = (await page.locator('#jwt-exp').innerText()).trim();

      check(algText.includes('HS256'), true, 'algorithm banner detects HS256');
      check(headerText.includes('JWT'), true, 'header contains JWT typ');
      check(payloadText.includes('1234567890'), true, 'payload contains sub 1234567890');
      check(payloadText.includes('John Doe'), true, 'payload contains name John Doe');
      check(expText.includes('Expired'), true, 'sample exp timestamp 1735689600 is expired');

      await capture?.('result', page.locator('#jwt-payload-card'));
    }
  },
  {
    kind: 'invalid',
    name: 'empty input shows error, clears stale state, and blocks stale verification',
    async run({ page, check }) {
      await page.locator('#jwt-sample').click();
      await page.waitForSelector('#jwt-payload-card', { state: 'visible' });

      await page.locator('#jwt-input').fill('   ');
      await page.locator('#jwt-decode').click();
      await page.waitForSelector('#jwt-error', { state: 'visible' });

      const errText = (await page.locator('#jwt-error').innerText()).trim();
      const payloadHidden = await page.locator('#jwt-payload-card').isHidden();
      check(errText.includes('Paste a JWT token first'), true, 'empty decode prompts for token');
      check(payloadHidden, true, 'empty decode hides previous payload card');

      await page.locator('#jwt-verify-key').fill('your-256-bit-secret');
      await page.locator('#jwt-verify-btn').click();
      const verifyText = (await page.locator('#jwt-verify-result').innerText()).trim();
      check(verifyText.includes('Decode a token first'), true, 'verify rejects stale token after empty decode');
    }
  },
  {
    kind: 'invalid',
    name: 'malformed token displays honest error and recovers on valid sample',
    async run({ page, check }) {
      await page.locator('#jwt-input').fill('not-a-valid-jwt');
      await page.locator('#jwt-decode').click();
      await page.waitForSelector('#jwt-error', { state: 'visible' });

      const errText = (await page.locator('#jwt-error').innerText()).trim();
      const headerHidden = await page.locator('#jwt-header-card').isHidden();
      check(errText.includes('2 or 3 dot-separated parts'), true, 'reports missing dot-separated parts');
      check(headerHidden, true, 'keeps header card hidden on invalid token');

      await page.locator('#jwt-sample').click();
      await page.waitForSelector('#jwt-payload-card', { state: 'visible' });
      const payloadText = (await page.locator('#jwt-payload').innerText()).trim();
      check(payloadText.includes('admin'), true, 'recovers and decodes role claim on valid token');
    }
  },
  {
    kind: 'boundary',
    name: 'HMAC HS256 signature verification accepts valid secret and rejects wrong secret',
    async run({ page, check }) {
      await page.locator('#jwt-gen-header').fill('{"alg":"HS256","typ":"JWT"}');
      await page.locator('#jwt-gen-payload').fill('{"sub":"verify-user","role":"tester"}');
      await page.locator('#jwt-gen-secret').fill('test-secret-123');
      await page.locator('#jwt-gen-btn').click();
      await page.waitForSelector('#jwt-gen-output', { state: 'visible' });
      const signedJwt = (await page.locator('#jwt-gen-output').innerText()).trim();

      await page.locator('#jwt-input').fill(signedJwt);
      await page.locator('#jwt-decode').click();
      await page.waitForSelector('#jwt-payload-card', { state: 'visible' });

      await page.locator('#jwt-verify-mode-secret').click();
      const placeholder = await page.locator('#jwt-verify-key').getAttribute('placeholder');
      check((placeholder || '').includes('&#x2026;'), false, 'placeholder does not contain raw HTML entity');

      await page.locator('#jwt-verify-key').fill('test-secret-123');
      await page.locator('#jwt-verify-btn').click();
      await page.waitForSelector('#jwt-verify-result', { state: 'visible' });
      const validMsg = (await page.locator('#jwt-verify-result').innerText()).trim();
      check(validMsg.includes('Signature is VALID'), true, 'accepts correct HS256 secret');

      await page.locator('#jwt-verify-key').fill('wrong-secret');
      await page.locator('#jwt-verify-btn').click();
      await page.waitForTimeout(100);
      const invalidMsg = (await page.locator('#jwt-verify-result').innerText()).trim();
      check(invalidMsg.includes('Signature is INVALID'), true, 'rejects wrong HS256 secret');
    }
  },
  {
    kind: 'boundary',
    name: 'JSON schema validation checks required claims accurately',
    async run({ page, check }) {
      await page.locator('#jwt-sample').click();
      await page.waitForSelector('#jwt-payload-card', { state: 'visible' });

      await page.locator('#jwt-schema').fill('{"type":"object","required":["sub","exp"]}');
      await page.locator('#jwt-schema-validate').click();
      await page.waitForSelector('#jwt-schema-result', { state: 'visible' });
      const passMsg = (await page.locator('#jwt-schema-result').innerText()).trim();
      check(passMsg.includes('Payload is VALID'), true, 'passes when sub and exp are present');

      await page.locator('#jwt-schema').fill('{"type":"object","required":["sub","tenant_id"]}');
      await page.locator('#jwt-schema-validate').click();
      const failMsg = (await page.locator('#jwt-schema-result').innerText()).trim();
      check(failMsg.includes('missing required property "tenant_id"'), true, 'reports missing required claim');
    }
  },
  {
    kind: 'repeat',
    name: 'bulk decoder handles mixed lines and generator signs a decodable HS256 JWT',
    async run({ page, check }) {
      await page.locator('#jwt-gen-header').fill('{"alg":"HS256","typ":"JWT"}');
      await page.locator('#jwt-gen-payload').fill('{"sub":"maya-test","role":"editor"}');
      await page.locator('#jwt-gen-secret').fill('test-secret-123');
      await page.locator('#jwt-gen-btn').click();
      await page.waitForSelector('#jwt-gen-output', { state: 'visible' });
      const generated = (await page.locator('#jwt-gen-output').innerText()).trim();
      check(generated.split('.').length === 3, true, 'generator outputs a 3-part JWT');

      await page.locator('#jwt-bulk-input').fill(generated + '\nbad-token');
      await page.locator('#jwt-bulk-decode').click();
      const bulkText = (await page.locator('#jwt-bulk-results').innerText()).trim();
      check(bulkText.includes('HS256'), true, 'bulk decoder parses valid HS256 line');
      check(bulkText.includes('Invalid'), true, 'bulk decoder marks malformed line invalid');

      await page.locator('#jwt-input').fill(generated);
      await page.locator('#jwt-decode').click();
      await page.waitForSelector('#jwt-payload-card', { state: 'visible' });
      const decodedPayload = (await page.locator('#jwt-payload').innerText()).trim();
      check(decodedPayload.includes('maya-test'), true, 'generated JWT decodes back with matching sub');
    }
  },
  {
    kind: 'normal',
    name: 'nbf timing warns before activation with or without exp and clears stale state',
    async run({ page, check }) {
      // Independent unsigned fixtures exercise only temporal claim display;
      // they are not authentication credentials or valid signatures.
      const now = Math.floor(Date.parse('2030-01-01T00:00:00Z') / 1000);
      await page.clock.setFixedTime(new Date(now * 1000));
      const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url');
      const decode = async payload => {
        await page.locator('#jwt-input').fill(encode({alg:'none',typ:'JWT'}) + '.' + encode(payload) + '.');
        await page.locator('#jwt-decode').click();
        await page.waitForSelector('#jwt-payload-card', { state:'visible' });
      };
      const status = () => page.locator('#jwt-exp').innerText();
      const note = () => page.locator('#jwt-exp-note').innerText();
      await decode({sub:'future',nbf:now+120,exp:now+600});
      check(await status(), 'Not valid yet', 'future nbf blocks current validity even with future expiry');
      check((await note()).includes('nbf in 2m 0s'), true, 'shows accurate two-minute countdown');
      await decode({sub:'no-exp',nbf:now+120});
      check(await status(), 'Not valid yet', 'nbf-only token still shows warning');
      check((await note()).includes('No expiry (exp) claim'), true, 'does not invent expiry');
      await decode({sub:'boundary',nbf:now,exp:now+600});
      check(await status(), 'Expires in 10m 0s', 'exact nbf boundary is reached');
      check((await note()).includes('Not-before (nbf) time reached'), true, 'reports nbf reached');
      await decode({sub:'past',nbf:now-60});
      check(await status(), 'Not-before reached', 'past nbf without exp is not claimed fully valid');
      await decode({sub:'expired',nbf:now+120,exp:now-1});
      check(await status(), 'Expired', 'expiry takes precedence even with future nbf');
      await decode({sub:'neither'});
      check(await page.locator('#jwt-exp-card').isHidden(), true, 'no temporal claims hides stale warning');
      await decode({nbf:now+120});
      await page.locator('#jwt-clear').click();
      check(await page.locator('#jwt-exp-card').isHidden(), true, 'clear removes temporal warning');
    }
  }
];
