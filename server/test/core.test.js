import test from 'node:test';
import assert from 'node:assert/strict';
import { validateEnquiry, looksLikeSpam, rateLimiter } from '../lib/validate.js';
import { renderHead } from '../lib/html.js';
import { buildCredits, activeTeam } from '../../shared/credits.js';
import { routes } from '../../shared/seo.js';

const good = { fullName:'Test Person', email:'t@example.com', subject:'Project enquiry', service:'Web Development', description:'A description that is long enough.' };
test('valid enquiry passes', () => assert.equal(validateEnquiry(good).ok, true));
test('invalid enquiry reports fields', () => assert.deepEqual(Object.keys(validateEnquiry({ email:'x', phone:'abc' }).errors).sort(), ['description','email','fullName','phone','service','subject']));
test('non-strings are rejected', () => assert.equal(validateEnquiry({ ...good, email:{ $gt:'' } }).ok, false));
test('enquiries trim and bound user text', () => {
  const { data, errors } = validateEnquiry({ ...good, fullName:'  Test Person  ', subject:' ', description:'\0' + good.description });
  assert.equal(data.fullName, 'Test Person');
  assert.equal(data.description, good.description);
  assert.equal(errors.subject, 'Please enter a subject.');
  assert.equal(validateEnquiry({ ...good, subject:'s'.repeat(161) }).ok, false);
});
test('spam checks', () => { assert.equal(looksLikeSpam({ elapsed: 9000 }), false); assert.equal(looksLikeSpam({ elapsed: 9000, website:'x' }), true); assert.equal(looksLikeSpam({}), true); });
test('spam checks tolerate malformed payloads', () => { assert.equal(looksLikeSpam(null), true); assert.equal(looksLikeSpam([]), true); });
test('rate limit', () => { const a = rateLimiter({ max:2, windowMs:100 }); assert.deepEqual([a('k',0),a('k',1),a('k',2),a('k',200)], [true,true,false,true]); });
test('rate limiter bounds tracked client keys', () => { const a = rateLimiter({ maxKeys:1 }); assert.equal(a('first',0), true); assert.equal(a('second',1), false); });
test('credits dedupe and link projects', () => {
  const m = [{ slug:'a', name:'A' }, { slug:'a', name:'A' }, { slug:'b', name:'B', status:'external' }];
  const p = [{ slug:'p', name:'P', contributors:[{ member:'a' }, { member:'a' }, { member:'b' }] }];
  const c = buildCredits(m, p);
  assert.equal(c.length, 2); assert.equal(c[0].projects.length, 1); assert.equal(activeTeam(m).length, 2);
});
test('active team follows configured order', () => {
  const members = [
    { slug:'later', order:3 },
    { slug:'inactive', order:1, status:'inactive' },
    { slug:'earlier', order:2 }
  ];
  assert.deepEqual(activeTeam(members).map(member => member.slug), ['earlier', 'later']);
});
test('head rendering and 404', () => {
  const t = '<head><!--head--><title>x</title><!--/head--></head>';
  assert.equal(renderHead(t, {}, '/about', 'https://x.test').status, 200);
  assert.equal(renderHead(t, {}, '/nope', 'https://x.test').status, 404);
  assert.match(renderHead(t, { members:[{ slug:'z', name:'<b>' }] }, '/team/z', 'https://x.test').html, /&lt;b&gt;/);
  assert.ok(routes({})['/services/3d-modelling']);
});
