// The service of the plugin Microsoft 365. Opfold starts this file in its own Node process.
//
//   - The service reads the calendar, the unread mails, and the chats with the connector of Opfold. It gets no token.
//   - Microsoft sends no event to a desktop app, so the service reads each source again after its interval.
//   - The service reads only while the page is open, or while the count on the icon is on.
//   - The content stays in the memory. The data folder holds only the options and the ids of the seen items.
const fs = require('node:fs');
const path = require('node:path');

const connector = 'microsoft-365';
const sources = ['calendar', 'mail', 'chats'];
const minuteMs = 60_000;
/** The service checks two times in each minute which source needs a read. */
const tickMs = 30_000;
/** The open page sends a sign of life each 30 seconds. After this time without a sign, the page is closed. */
const watchMs = 75_000;
/** After failed reads, the time to the next read doubles up to this limit. */
const maxWaitMs = 60 * minuteMs;
const maxFailureSteps = 5;
const maxRules = 50;
const refreshIntervals = [0, 1, 2, 5, 10, 15, 30, 60];
const mailFields = 'id,subject,from,receivedDateTime,bodyPreview,importance,hasAttachments,isRead,webLink';
const eventFields = 'id,subject,start,end,isAllDay,isCancelled,sensitivity,isOnlineMeeting,location,organizer,attendees,responseStatus,bodyPreview,webLink';
/** Microsoft Graph sorts a filtered list only when the sort field is the first field of the filter. */
const unreadMailFilter = 'receivedDateTime ge 1900-01-01T00:00:00Z and isRead eq false and isDraft eq false';
const answers = { none: 'none', organizer: 'organizer', accepted: 'accepted', tentativelyAccepted: 'tentative', declined: 'declined', notResponded: 'open' };
const chatKinds = { oneOnOne: 'one-on-one', group: 'group', meeting: 'meeting' };
const defaultOptions = {
  /** The minutes between two reads of each source. `0` means that only the user starts a read. */
  intervals: { calendar: 15, mail: 5, chats: 5 },
  /** The service does not read a source that is off. */
  sources: { calendar: true, mail: true, chats: true },
  days: 'work-week',
  hasPrivateTitles: false,
  hasPreviews: true,
  hasReadChats: true,
  /** The place of the seen state of a mail: `opfold` or `m365`. `m365` also marks the mail as read in the mailbox. */
  seenTarget: 'opfold',
  /** The items of the count on the icon: `none`, `mail`, or `all`. */
  count: 'none',
  /** Each rule assigns the items with a text to a project. */
  rules: [],
};

/**
 * Creates the content of the page.
 *
 * `host.call` calls a method of Opfold. `host.now` gives the time in milliseconds. `host.store` reads and writes the
 * options and the seen items.
 */
function createContent(host) {
  let { options, seen } = toStored(host.store.read());
  let access = { canRead: false, canWrite: false, account: '' };
  let events = [];
  let mails = [];
  let chats = [];
  let states = createRecord(() => ({ status: 'idle', error: '', readAt: '' }));
  let times = createRecord(() => ({ attemptAt: 0, failures: 0 }));
  /** A new number after each sign-out. A read that started before the sign-out does not store its answer. */
  let session = 0;
  let watchedAt = 0;
  let badge = 0;
  const reads = new Map();

  function getData() {
    return {
      access,
      options,
      events,
      mails: mails.map(({ isRead, ...mail }) => ({ ...mail, isUnread: !isRead && !seen.mail.includes(mail.id) })),
      chats: chats.map(({ lastReadAt, ...chat }) => ({ ...chat, isUnread: isChatUnread(chat.lastMessageAt, lastReadAt, seen.chats[chat.id] ?? '') })),
      states,
    };
  }

  /** Sends the content to the open page, and the count to the icon. */
  function publish() {
    const data = getData();
    const count = countUnread(data);

    host.call('ui.post', { kind: 'data', data }).catch(host.log);

    if (count === badge) return;

    badge = count;
    host.call('badge.set', { count }).catch(host.log);
  }

  function setAccess(next) {
    const isNewAccount = access.account !== next.account;

    access = next;

    if (!access.canRead || isNewAccount) {
      session += 1;
      events = [];
      mails = [];
      chats = [];
      states = createRecord(() => ({ status: 'idle', error: '', readAt: '' }));
      times = createRecord(() => ({ attemptAt: 0, failures: 0 }));
      reads.clear();
    }

    publish();
    tick();
  }

  /** Reads each source that is due. */
  function tick() {
    const isWatched = watchedAt > 0 && host.now() - watchedAt < watchMs;

    if (!access.canRead || (!isWatched && options.count === 'none')) return;

    // The count needs only the sources that it includes.
    const wanted = isWatched ? sources : options.count === 'all' ? ['mail', 'chats'] : ['mail'];

    for (const source of wanted) if (isDue(source)) void readSource(source);
  }

  /** A source without a read is always due. Each other source is due after its interval. */
  function isDue(source) {
    const { attemptAt, failures } = times[source];
    const interval = options.intervals[source] * minuteMs;

    if (!options.sources[source] || reads.has(source)) return false;
    if (attemptAt === 0) return true;
    if (interval === 0) return false;

    // The limit must not make an interval of the user shorter.
    const wait = Math.max(interval, Math.min(interval * 2 ** Math.min(failures, maxFailureSteps), maxWaitMs));

    return host.now() - attemptAt >= wait;
  }

  /** Reads one source. A second call during the read waits for the same read. */
  function readSource(source) {
    const running = reads.get(source);

    if (running) return running;

    const read = runRead(source).finally(() => {
      if (reads.get(source) === read) reads.delete(source);
    });

    reads.set(source, read);

    return read;
  }

  async function runRead(source) {
    const current = session;

    times[source].attemptAt = host.now();
    setSourceState(source, { status: 'loading' });

    try {
      const store = await loadSource(source);

      if (current !== session) return;

      store();
      times[source].failures = 0;
      setSourceState(source, { status: 'ready', error: '', readAt: new Date(host.now()).toISOString() });
    } catch (error) {
      if (current !== session) return;

      times[source].failures += 1;
      // The page shows its own text for each code. A text of Microsoft can hold content of the user.
      setSourceState(source, { status: 'error', error: error.message === 'not-signed-in' ? 'not-signed-in' : 'failed' });
    }
  }

  /** Reads a source and returns the function that stores the answer. */
  async function loadSource(source) {
    if (source === 'calendar') {
      const { start, end } = getCalendarRange(new Date(host.now()));
      const answer = await read('get-calendar-view', {
        startDateTime: start.toISOString(),
        endDateTime: end.toISOString(),
        timezone: 'UTC',
        select: eventFields,
        orderby: 'start/dateTime',
        top: 200,
      });

      return () => {
        events = toEvents(answer);
      };
    }

    if (source === 'mail') {
      const answer = await read('list-mail-messages', { filter: unreadMailFilter, orderby: 'receivedDateTime desc', top: 25, select: mailFields });

      return () => {
        mails = toMails(answer);
        // The list holds only unread mails. A mail that left the list needs no entry in the file.
        setSeen({ ...seen, mail: seen.mail.filter((id) => mails.some((mail) => mail.id === id)) });
      };
    }

    const answer = await read('list-chats', { expand: 'members,lastMessagePreview', orderby: 'lastMessagePreview/createdDateTime desc', top: 30 });

    return () => {
      chats = toChats(answer, access.account);
      setSeen({ ...seen, chats: Object.fromEntries(Object.entries(seen.chats).filter(([id]) => chats.some((chat) => chat.id === id))) });
    };
  }

  function read(tool, input) {
    return host.call('connectors.read', { connector, tool, input });
  }

  function setSourceState(source, change) {
    states = { ...states, [source]: { ...states[source], ...change } };
    publish();
  }

  function setSeen(next) {
    if (JSON.stringify(next) === JSON.stringify(seen)) return;

    seen = next;
    host.store.write({ options, seen });
  }

  /** Marks a mail or a chat as seen, or as not seen. `isInMailbox` tells that the page also changed the mailbox. */
  function markSeen({ source, id, isSeen, isInMailbox }) {
    if (source === 'chats') {
      const chat = chats.find((item) => item.id === id);
      const { [id]: _removed, ...others } = seen.chats;

      // A chat without the stored time shows as unread only when Microsoft Teams also has an unread message.
      if (chat) setSeen({ ...seen, chats: isSeen ? { ...others, [id]: chat.lastMessageAt } : others });

      return;
    }

    if (!mails.some((mail) => mail.id === id)) return;
    if (isInMailbox) mails = mails.map((mail) => (mail.id === id ? { ...mail, isRead: isSeen } : mail));

    const others = seen.mail.filter((item) => item !== id);

    setSeen({ ...seen, mail: isSeen ? [...others, id] : others });
  }

  /** Runs one message of the page. */
  function handleMessage(message) {
    switch (message?.kind) {
      case 'open':
      case 'watch':
        watchedAt = host.now();

        if (message.kind === 'open') publish();

        break;
      case 'refresh':
        if (!access.canRead) return;

        for (const source of sources) if (options.sources[source] && (message.source === undefined || message.source === source)) void readSource(source);

        return;
      case 'options':
        options = toOptions(message.options);
        host.store.write({ options, seen });
        publish();
        break;
      case 'seen':
        markSeen(message);
        publish();

        return;
      case 'answered':
        // Microsoft has the answer. The next read gives the same value.
        events = events.map((event) => (event.id === message.id ? { ...event, answer: message.answer } : event));
        publish();

        return;
      default:
        return;
    }

    // An open page and a new option can make a source due.
    tick();
  }

  return { getData, handleMessage, setAccess, tick };
}

/** Returns the count for the icon: the unread mails, and with `all` also the chats with a new message. */
function countUnread({ options, mails, chats }) {
  if (options.count === 'none') return 0;

  const mailCount = options.sources.mail ? mails.filter((mail) => mail.isUnread).length : 0;
  const chatCount = options.count === 'all' && options.sources.chats ? chats.filter((chat) => chat.isUnread).length : 0;

  return mailCount + chatCount;
}

/** Returns the calendar range of the page: from the Monday of the current week, for two weeks. The times are local midnights. */
function getCalendarRange(now) {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  // Sunday has the number 0, so it is the seventh day of the week.
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));

  const end = new Date(start);

  end.setDate(end.getDate() + 14);

  return { start, end };
}

/** Returns the events in the order of time. The read must ask for the times in UTC. */
function toEvents(answer) {
  return toRecords(answer?.value)
    .flatMap((item) => {
      const id = toText(item.id);
      const start = toIsoTime(item.start);
      const end = toIsoTime(item.end);

      if (id === '' || start === '' || end === '') return [];

      return [
        {
          id,
          title: toText(item.subject),
          start,
          end,
          isAllDay: item.isAllDay === true,
          isCancelled: item.isCancelled === true,
          isPrivate: item.sensitivity === 'private' || item.sensitivity === 'confidential',
          isOnline: item.isOnlineMeeting === true,
          location: toText(item.location?.displayName),
          organizer: readAddressName(item.organizer),
          attendees: toRecords(item.attendees).map(readAddressName).filter(Boolean),
          answer: answers[toText(item.responseStatus?.response)] ?? 'none',
          preview: toText(item.bodyPreview),
          link: toLink(item.webLink),
        },
      ];
    })
    .sort((first, second) => first.start.localeCompare(second.start));
}

function toMails(answer) {
  return toRecords(answer?.value).flatMap((item) => {
    const id = toText(item.id);

    if (id === '') return [];

    return [
      {
        id,
        subject: toText(item.subject),
        sender: readAddressName(item.from),
        senderAddress: toText(item.from?.emailAddress?.address),
        receivedAt: toText(item.receivedDateTime),
        preview: toText(item.bodyPreview),
        isImportant: item.importance === 'high',
        isRead: item.isRead === true,
        link: toLink(item.webLink),
      },
    ];
  });
}

/** Returns the chats, the chat with the newest message first. `account` is the sign-in name of the user. */
function toChats(answer, account) {
  return toRecords(answer?.value)
    .flatMap((item) => {
      const id = toText(item.id);

      if (id === '') return [];

      const last = item.lastMessagePreview ?? {};
      const lastSender = toText(last.from?.user?.displayName) || toText(last.from?.application?.displayName);
      const others = toRecords(item.members)
        .filter((member) => toText(member.email).toLowerCase() !== account.toLowerCase())
        .map((member) => toText(member.displayName))
        .filter(Boolean);

      return [
        {
          id,
          title: toText(item.topic) || others.join(', ') || lastSender,
          kind: chatKinds[toText(item.chatType)] ?? 'group',
          lastSender,
          lastMessageAt: toText(last.createdDateTime),
          preview: last.isDeleted === true ? '' : toPreview(last.body),
          lastReadAt: toText(item.viewpoint?.lastMessageReadDateTime),
          link: toLink(item.webUrl),
        },
      ];
    })
    .sort((first, second) => second.lastMessageAt.localeCompare(first.lastMessageAt));
}

/** Returns `true` for a chat with a message that is newer than the last read message. `seenAt` is the time that the plugin stored. */
function isChatUnread(lastMessageAt, lastReadAt, seenAt) {
  return toTime(lastMessageAt) > Math.max(toTime(lastReadAt), toTime(seenAt));
}

/** Returns valid options. Each value that is missing or not valid gets its default. */
function toOptions(value) {
  const input = isRecord(value) ? value : {};
  const intervals = isRecord(input.intervals) ? input.intervals : {};
  const shown = isRecord(input.sources) ? input.sources : {};

  return {
    intervals: createRecord((source) => (refreshIntervals.includes(intervals[source]) ? intervals[source] : defaultOptions.intervals[source])),
    sources: createRecord((source) => (typeof shown[source] === 'boolean' ? shown[source] : defaultOptions.sources[source])),
    days: ['today', 'two-days'].includes(input.days) ? input.days : defaultOptions.days,
    hasPrivateTitles: input.hasPrivateTitles === true,
    hasPreviews: input.hasPreviews !== false,
    hasReadChats: input.hasReadChats !== false,
    seenTarget: input.seenTarget === 'm365' ? 'm365' : defaultOptions.seenTarget,
    count: ['mail', 'all'].includes(input.count) ? input.count : defaultOptions.count,
    rules: toRecords(input.rules)
      .map((rule) => ({ text: toText(rule.text).trim(), project: toText(rule.project).trim() }))
      .filter((rule) => rule.text !== '' && rule.project !== '')
      .slice(0, maxRules),
  };
}

/** Returns the options and the seen items of the file. A missing file and a damaged file give the defaults. */
function toStored(value) {
  const seen = isRecord(value?.seen) ? value.seen : {};
  const chats = isRecord(seen.chats) ? seen.chats : {};

  return {
    options: toOptions(value?.options),
    seen: {
      mail: (Array.isArray(seen.mail) ? seen.mail : []).filter((id) => typeof id === 'string'),
      chats: Object.fromEntries(Object.entries(chats).filter(([, time]) => typeof time === 'string')),
    },
  };
}

/** Returns the text of a message on one line, without the tags of HTML. */
function toPreview(body) {
  const content = toText(body?.content);
  const entities = { '&nbsp;': ' ', '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" };
  const text = body?.contentType === 'html' ? content.replace(/<[^>]*>/g, ' ').replace(/&(nbsp|amp|lt|gt|quot|#39);/g, (entity) => entities[entity]) : content;

  return text.replace(/\s+/g, ' ').trim();
}

/** Microsoft gives a time without a zone and with seven digits of a second. The read asks for UTC, so the zone is UTC. */
function toIsoTime(value) {
  const time = Date.parse(`${toText(value?.dateTime).replace(/(\.\d{3})\d+$/, '$1')}Z`);

  return Number.isNaN(time) ? '' : new Date(time).toISOString();
}

function toTime(value) {
  const time = Date.parse(value);

  return Number.isNaN(time) ? 0 : time;
}

/** Returns the name of a person, or the address when the person has no name. */
function readAddressName(value) {
  return toText(value?.emailAddress?.name) || toText(value?.emailAddress?.address);
}

function toLink(value) {
  return toText(value).startsWith('https://') ? value : '';
}

function toText(value) {
  return typeof value === 'string' ? value : '';
}

function toRecords(value) {
  return Array.isArray(value) ? value.filter(isRecord) : [];
}

function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function createRecord(create) {
  return Object.fromEntries(sources.map((source) => [source, create(source)]));
}

/** Reads and writes the file of the plugin. The ids of the seen items are personal, so git ignores the data folder. */
function createStore(folder) {
  const file = path.join(folder, 'state.json');

  return {
    read() {
      try {
        return JSON.parse(fs.readFileSync(file, 'utf8'));
      } catch {
        return null;
      }
    },
    write(value) {
      fs.writeFileSync(path.join(folder, '.gitignore'), '*\n');
      fs.writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`, { mode: 0o600 });
    },
  };
}

/** Connects the content with the message channel of Opfold. */
function start() {
  const pending = new Map();
  let nextId = 1;

  /** Calls a method of Opfold. The promise gets the result, or an error with the text of the app. */
  const call = (method, params) =>
    new Promise((resolve, reject) => {
      const id = nextId;

      nextId += 1;
      pending.set(id, { resolve, reject });
      process.send({ type: 'call', id, method, params });
    });
  const log = (error) => void call('log', { text: `m365: ${error.message}` }).catch(() => undefined);
  const content = createContent({ call, log, now: Date.now, store: createStore(process.env.OPFOLD_PLUGIN_DATA) });

  process.on('message', (message) => {
    if (message.type === 'result' || message.type === 'error') {
      const request = pending.get(message.id);

      pending.delete(message.id);

      if (message.type === 'result') request?.resolve(message.result);
      else request?.reject(new Error(message.message));
    }

    if (message.type === 'event' && message.name === 'connectors:changed' && message.payload.connector === connector) content.setAccess(message.payload.state);
    if (message.type === 'ui-message') content.handleMessage(message.payload);
  });
  call('connectors.state', { connector }).then(content.setAccess, log);
  setInterval(content.tick, tickMs);
}

// The test loads this file as a module. Only Opfold sets the data folder.
if (process.env.OPFOLD_PLUGIN_DATA) start();
else module.exports = { createContent };
