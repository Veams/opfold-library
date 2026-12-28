// The tests of the service of the plugin Microsoft 365. Usage: node --test
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { test } from 'node:test';

const { createContent } = createRequire(import.meta.url)('../plugins/m365/service.js');
const minuteMs = 60_000;
const signedIn = { canRead: true, canWrite: true, account: 'me@example.test' };
const mail = (id, isRead = false) => ({ id, subject: `Mail ${id}`, from: { emailAddress: { name: 'Ada', address: 'ada@example.test' } }, receivedDateTime: '2027-01-04T08:00:00Z', isRead });
const chat = (id, lastMessageAt, lastReadAt) => ({
  id,
  chatType: 'oneOnOne',
  members: [{ displayName: 'Me', email: 'ME@example.test' }, { displayName: 'Ada', email: 'ada@example.test' }],
  lastMessagePreview: { createdDateTime: lastMessageAt, from: { user: { displayName: 'Ada' } }, body: { contentType: 'html', content: '<p>Hi&nbsp;you</p><p>Bye</p>' } },
  viewpoint: { lastMessageReadDateTime: lastReadAt },
});

/** Creates the content with a fake host. `advance` moves the clock and runs the timer of the service. */
function createApp(stored = null) {
  const app = { now: Date.parse('2027-01-06T09:00:00Z'), reads: [], badges: [], data: null, stored, answers: {} };

  app.answers = {
    'get-calendar-view': () => ({ value: [] }),
    'list-mail-messages': () => ({ value: [mail('m1'), mail('m2')] }),
    'list-chats': () => ({ value: [chat('c1', '2027-01-05T10:00:00Z', '2027-01-05T09:00:00Z')] }),
  };
  app.content = createContent({
    now: () => app.now,
    log: (error) => assert.fail(error),
    store: { read: () => app.stored, write: (value) => (app.stored = value) },
    call: async (method, params) => {
      if (method === 'ui.post') app.data = params.data;
      if (method === 'badge.set') app.badges.push(params.count);
      if (method !== 'connectors.read') return null;

      app.reads.push(params.tool);

      return app.answers[params.tool](params.input);
    },
  });
  app.settle = () => new Promise((resolve) => setImmediate(resolve));
  app.send = async (message) => {
    app.content.handleMessage(message);
    await app.settle();
  };
  app.signIn = async (access = signedIn) => {
    app.content.setAccess(access);
    await app.settle();
  };
  app.advance = async (minutes, { isOpen = true } = {}) => {
    app.now += minutes * minuteMs;
    app.reads = [];
    if (isOpen) await app.send({ kind: 'watch' });
    else app.content.tick();
    await app.settle();
  };

  return app;
}

test('reads only while the page is open, and reads each source again after its interval', async () => {
  const app = createApp();

  await app.signIn();
  assert.deepEqual(app.reads, []);

  await app.send({ kind: 'open' });
  assert.deepEqual(app.reads, ['get-calendar-view', 'list-mail-messages', 'list-chats']);

  await app.advance(4);
  assert.deepEqual(app.reads, []);
  await app.advance(1);
  assert.deepEqual(app.reads, ['list-mail-messages', 'list-chats']);
  await app.advance(60, { isOpen: false });
  assert.deepEqual(app.reads, []);
});

test('reads for the count while the page is closed, and only the sources of the count', async () => {
  const app = createApp({ options: { count: 'mail' } });

  await app.signIn();
  assert.deepEqual(app.reads, ['list-mail-messages']);
  assert.deepEqual(app.badges, [2]);

  await app.send({ kind: 'options', options: { ...app.data.options, count: 'none' } });
  assert.deepEqual(app.badges, [2, 0]);
});

test('waits longer after each failure, and gives a code and no text of the error', async () => {
  const app = createApp();

  app.answers['list-mail-messages'] = () => Promise.reject(new Error('mailbox of ada@example.test'));
  await app.signIn();
  await app.send({ kind: 'open' });
  assert.deepEqual(app.data.states.mail, { status: 'error', error: 'failed', readAt: '' });

  await app.advance(5);
  assert.ok(!app.reads.includes('list-mail-messages'));
  await app.advance(5);
  assert.ok(app.reads.includes('list-mail-messages'));

  app.answers['list-mail-messages'] = () => Promise.reject(new Error('not-signed-in'));
  await app.send({ kind: 'refresh', source: 'mail' });
  assert.equal(app.data.states.mail.error, 'not-signed-in');
});

test('removes the content after a sign-out, and ignores a read that started before it', async () => {
  const app = createApp();
  let answer;

  app.answers['list-mail-messages'] = () => new Promise((resolve) => (answer = resolve));
  await app.signIn();
  await app.send({ kind: 'open' });
  assert.equal(app.data.chats.length, 1);

  await app.signIn({ canRead: false, canWrite: false, account: '' });
  answer({ value: [mail('m1')] });
  await app.settle();

  assert.deepEqual([app.data.mails, app.data.chats, app.data.access.canRead], [[], [], false]);
  assert.equal(app.data.states.mail.status, 'idle');
});

test('stores a seen mail, and removes it from the file when it leaves the list', async () => {
  const app = createApp();

  await app.signIn();
  await app.send({ kind: 'open' });
  await app.send({ kind: 'seen', source: 'mail', id: 'm1', isSeen: true });
  assert.deepEqual(app.data.mails.map(({ isUnread }) => isUnread), [false, true]);
  assert.deepEqual(app.stored.seen.mail, ['m1']);

  await app.send({ kind: 'seen', source: 'mail', id: 'm1', isSeen: false });
  assert.deepEqual(app.data.mails.map(({ isUnread }) => isUnread), [true, true]);

  await app.send({ kind: 'seen', source: 'mail', id: 'm1', isSeen: true, isInMailbox: true });
  app.answers['list-mail-messages'] = () => ({ value: [mail('m2')] });
  await app.send({ kind: 'refresh' });
  assert.deepEqual(app.stored.seen.mail, []);
});

test('shows a seen chat as unread again after a new message', async () => {
  const app = createApp();

  await app.signIn();
  await app.send({ kind: 'open' });
  assert.deepEqual({ ...app.data.chats[0], link: undefined }, { id: 'c1', title: 'Ada', kind: 'one-on-one', lastSender: 'Ada', lastMessageAt: '2027-01-05T10:00:00Z', preview: 'Hi you Bye', link: undefined, isUnread: true });

  await app.send({ kind: 'seen', source: 'chats', id: 'c1', isSeen: true });
  assert.equal(app.data.chats[0].isUnread, false);

  app.answers['list-chats'] = () => ({ value: [chat('c1', '2027-01-06T08:00:00Z', '2027-01-05T09:00:00Z')] });
  await app.send({ kind: 'refresh', source: 'chats' });
  assert.equal(app.data.chats[0].isUnread, true);
});

test('reads the events in UTC and keeps the answer to an invitation', async () => {
  const app = createApp();

  app.answers['get-calendar-view'] = () => ({
    value: [
      { id: 'e2', subject: 'Later', start: { dateTime: '2027-01-06T12:00:00.0000000' }, end: { dateTime: '2027-01-06T13:00:00.0000000' }, responseStatus: { response: 'notResponded' }, webLink: 'http://example.test' },
      { id: 'e1', subject: 'First', start: { dateTime: '2027-01-06T08:00:00.0000000' }, end: { dateTime: '2027-01-06T09:00:00.0000000' } },
      { id: 'broken' },
    ],
  });
  await app.signIn();
  await app.send({ kind: 'open' });

  assert.deepEqual(app.data.events.map(({ id, start, answer, link }) => [id, start, answer, link]), [['e1', '2027-01-06T08:00:00.000Z', 'none', ''], ['e2', '2027-01-06T12:00:00.000Z', 'open', '']]);

  await app.send({ kind: 'answered', id: 'e2', answer: 'accepted' });
  assert.equal(app.data.events[1].answer, 'accepted');
});

test('replaces each option that is not valid with its default', () => {
  const app = createApp({
    options: { intervals: { mail: 3, chats: 30 }, sources: { chats: false, mail: 'no' }, days: 'year', count: 'many', seenTarget: 'm365', rules: [{ text: ' Ada ', project: 'Demo' }, { text: '', project: 'Demo' }, 'x'] },
    seen: { mail: ['m1', 4], chats: { c1: '2027-01-05T10:00:00Z', c2: 1 } },
  });
  const { options } = app.content.getData();

  assert.deepEqual(options.intervals, { calendar: 15, mail: 5, chats: 30 });
  assert.deepEqual(options.sources, { calendar: true, mail: true, chats: false });
  assert.deepEqual([options.days, options.count, options.seenTarget], ['work-week', 'none', 'm365']);
  assert.deepEqual(options.rules, [{ text: 'Ada', project: 'Demo' }]);
});
