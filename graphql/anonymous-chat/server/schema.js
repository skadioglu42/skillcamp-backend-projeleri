const { createSchema } = require('graphql-yoga');
const { GraphQLError } = require('graphql');
const { RedisPubSub } = require('graphql-redis-subscriptions');
const Redis = require('ioredis');

const url = process.env.REDIS_URL || 'redis://127.0.0.1:6379';
const publisher = new Redis(url);
const subscriber = new Redis(url);
const pubsub = new RedisPubSub({ publisher, subscriber });

const KEY = 'chat:messages';

const schema = createSchema({
  typeDefs: `
    type Message { id: ID! text: String! createdAt: String! }
    type Query { messages: [Message!]! }
    type Mutation { sendMessage(text: String!): Message! }
    type Subscription { messageSent: Message! }
  `,
  resolvers: {
    Query: {
      messages: async () => (await publisher.lrange(KEY, 0, -1)).map(JSON.parse),
    },
    Mutation: {
      sendMessage: async (_, { text }) => {
        const clean = text.trim();
        if (!clean || clean.length > 500) throw new GraphQLError('Mesaj 1-500 karakter olmalı');
        const message = { id: String(await publisher.incr('chat:id')), text: clean, createdAt: new Date().toISOString() };
        await publisher.multi().rpush(KEY, JSON.stringify(message)).ltrim(KEY, -100, -1).exec();
        await pubsub.publish('MESSAGE', { messageSent: message });
        return message;
      },
    },
    Subscription: {
      messageSent: { subscribe: () => pubsub.asyncIterator('MESSAGE') },
    },
  },
});

module.exports = schema;
module.exports.close = () => Promise.all([publisher.quit(), subscriber.quit()]);
