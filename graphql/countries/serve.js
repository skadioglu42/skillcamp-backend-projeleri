const http = require('http');
const { createYoga } = require('graphql-yoga');
const { WebSocketServer } = require('ws');
const { useServer } = require('graphql-ws/use/ws');

// HTTP (query/mutation) ve WebSocket (subscription) aynı portta çalışır.
module.exports = schema => {
  const yoga = createYoga({ schema, logging: 'warn', graphiql: { subscriptionsProtocol: 'WS' } });
  const server = http.createServer(yoga);
  const wss = new WebSocketServer({ server, path: yoga.graphqlEndpoint });
  useServer({ schema }, wss);
  return server;
};
