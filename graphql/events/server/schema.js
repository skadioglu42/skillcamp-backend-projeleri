const { createSchema, createPubSub } = require('graphql-yoga');
const { GraphQLError } = require('graphql');
const seed = require('./data.json');

const db = structuredClone(seed);
const pubsub = createPubSub();

// Her tip için alanlar: zorunlu (ekleme) ve isteğe bağlı (güncelleme) girişler buradan üretilir.
const types = {
  User: { list: 'users', one: 'user', fields: { username: 'String', email: 'String' } },
  Event: { list: 'events', one: 'event', fields: { title: 'String', desc: 'String', date: 'String', from: 'String', to: 'String', location_id: 'ID', user_id: 'ID' } },
  Location: { list: 'locations', one: 'location', fields: { name: 'String', desc: 'String', lat: 'Float', lng: 'Float' } },
  Participant: { list: 'participants', one: 'participant', fields: { user_id: 'ID', event_id: 'ID' } },
};
const refs = { user_id: 'users', location_id: 'locations', event_id: 'events' };
const plural = { User: 'Users', Event: 'Events', Location: 'Locations', Participant: 'Participants' };

const find = (list, id) => db[list].find(x => String(x.id) === String(id));
const notFound = (name, id) => new GraphQLError(`${name} bulunamadı: ${id}`);
const checkRefs = data => {
  for (const [key, list] of Object.entries(refs)) {
    if (data[key] !== undefined && !find(list, data[key])) throw notFound(key, data[key]);
  }
};

const fieldList = (fields, required) => Object.entries(fields).map(([k, t]) => `${k}: ${t}${required ? '!' : ''}`).join('\n');

const typeDefs = `
  type User { id: ID! username: String! email: String! events: [Event!]! }
  type Location { id: ID! name: String! desc: String! lat: Float! lng: Float! }
  type Participant { id: ID! user_id: ID! event_id: ID! username: String! user: User! event: Event! }
  type Event {
    id: ID! title: String! desc: String! date: String! from: String! to: String!
    location_id: ID! user_id: ID!
    user: User! location: Location! participants: [Participant!]!
  }
  type DeleteAll { count: Int! }
  ${Object.entries(types).map(([n, t]) => `
    input Add${n}Input { ${fieldList(t.fields, true)} }
    input Update${n}Input { ${fieldList(t.fields, false)} }
  `).join('')}
  type Query {
    ${Object.entries(types).map(([n, t]) => `${t.list}: [${n}!]! ${t.one}(id: ID!): ${n}!`).join('\n')}
  }
  type Mutation {
    ${Object.keys(types).map(n => `
      add${n}(data: Add${n}Input!): ${n}!
      update${n}(id: ID!, data: Update${n}Input!): ${n}!
      delete${n}(id: ID!): ${n}!
      deleteAll${plural[n]}: DeleteAll!
    `).join('')}
  }
  type Subscription {
    userCreated: User!
    eventCreated: Event!
    participantAdded(event_id: ID): Participant!
  }
`;

const Query = {};
const Mutation = {};
for (const [name, { list, one }] of Object.entries(types)) {
  Query[list] = () => db[list];
  Query[one] = (_, { id }) => {
    const item = find(list, id);
    if (!item) throw notFound(name, id);
    return item;
  };
  Mutation[`add${name}`] = (_, { data }) => {
    checkRefs(data);
    const id = Math.max(0, ...db[list].map(x => Number(x.id))) + 1;
    const item = { id, ...data };
    db[list].push(item);
    if (name === 'User') pubsub.publish('userCreated', item);
    if (name === 'Event') pubsub.publish('eventCreated', item);
    if (name === 'Participant') pubsub.publish('participantAdded', item);
    return item;
  };
  Mutation[`update${name}`] = (_, { id, data }) => {
    const item = find(list, id);
    if (!item) throw notFound(name, id);
    checkRefs(data);
    return Object.assign(item, data);
  };
  Mutation[`delete${name}`] = (_, { id }) => {
    const item = find(list, id);
    if (!item) throw notFound(name, id);
    db[list].splice(db[list].indexOf(item), 1);
    return item;
  };
  Mutation[`deleteAll${plural[name]}`] = () => ({ count: db[list].splice(0).length });
}

const resolvers = {
  Query,
  Mutation,
  Subscription: {
    userCreated: { subscribe: () => pubsub.subscribe('userCreated'), resolve: x => x },
    eventCreated: { subscribe: () => pubsub.subscribe('eventCreated'), resolve: x => x },
    participantAdded: {
      subscribe: async function* (_, { event_id }) {
        for await (const p of pubsub.subscribe('participantAdded')) {
          if (!event_id || String(p.event_id) === String(event_id)) yield p;
        }
      },
      resolve: x => x,
    },
  },
  User: { events: u => db.events.filter(e => String(e.user_id) === String(u.id)) },
  Event: {
    user: e => find('users', e.user_id),
    location: e => find('locations', e.location_id),
    participants: e => db.participants.filter(p => String(p.event_id) === String(e.id)),
  },
  Participant: {
    username: p => find('users', p.user_id)?.username ?? '(silinmiş kullanıcı)',
    user: p => find('users', p.user_id),
    event: p => find('events', p.event_id),
  },
};

module.exports = createSchema({ typeDefs, resolvers });
