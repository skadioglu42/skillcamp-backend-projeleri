const { createSchema, createPubSub } = require('graphql-yoga');
const { GraphQLError } = require('graphql');

const pubsub = createPubSub();
const questions = [];
let nextId = 1;

const find = id => {
  const question = questions.find(q => q.id === id);
  if (!question) throw new GraphQLError('Soru bulunamadı');
  return question;
};
const total = q => q.options.reduce((sum, o) => sum + o.votes, 0);

module.exports = createSchema({
  typeDefs: `
    type Option { id: ID! text: String! votes: Int! percent: Float! }
    type Question { id: ID! title: String! totalVotes: Int! options: [Option!]! }
    type Query { questions: [Question!]! question(id: ID!): Question! }
    type Mutation { createQuestion(title: String!, options: [String!]!): Question! vote(questionId: ID!, optionId: ID!): Question! }
    type Subscription { questionCreated: Question! voted(questionId: ID!): Question! }
  `,
  resolvers: {
    Query: {
      questions: () => questions,
      question: (_, { id }) => find(id),
    },
    Question: {
      totalVotes: total,
      options: q => q.options.map(o => ({ ...o, percent: total(q) ? (o.votes * 100) / total(q) : 0 })),
    },
    Mutation: {
      createQuestion: (_, { title, options }) => {
        const clean = options.map(o => o.trim()).filter(Boolean);
        if (!title.trim() || clean.length < 2) throw new GraphQLError('Soru ve en az iki seçenek gerekli');
        const question = { id: String(nextId++), title: title.trim(), options: clean.map((text, i) => ({ id: String(i + 1), text, votes: 0 })) };
        questions.unshift(question);
        pubsub.publish('created', question);
        return question;
      },
      vote: (_, { questionId, optionId }) => {
        const question = find(questionId);
        const option = question.options.find(o => o.id === optionId);
        if (!option) throw new GraphQLError('Seçenek bulunamadı');
        option.votes += 1;
        pubsub.publish('voted', questionId, question);
        return question;
      },
    },
    Subscription: {
      questionCreated: { subscribe: () => pubsub.subscribe('created'), resolve: q => q },
      voted: { subscribe: (_, { questionId }) => pubsub.subscribe('voted', questionId), resolve: q => q },
    },
  },
});
