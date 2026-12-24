import { ApolloClient, InMemoryCache, HttpLink, split } from '@apollo/client';
import { GraphQLWsLink } from '@apollo/client/link/subscriptions';
import { getMainDefinition } from '@apollo/client/utilities';
import { createClient } from 'graphql-ws';

const url = import.meta.env.VITE_GRAPHQL_URL || 'http://localhost:4000/graphql';

// Subscription'lar WebSocket, diğer istekler HTTP üzerinden gider.
const link = split(
  ({ query }) => {
    const def = getMainDefinition(query);
    return def.kind === 'OperationDefinition' && def.operation === 'subscription';
  },
  new GraphQLWsLink(createClient({ url: url.replace(/^http/, 'ws') })),
  new HttpLink({ uri: url }),
);

export default new ApolloClient({ link, cache: new InMemoryCache() });
