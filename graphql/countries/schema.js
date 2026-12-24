const { createSchema } = require('graphql-yoga');
const { countries, continents, languages, getEmojiFlag } = require('countries-list');

const country = code => (countries[code] ? { code, ...countries[code] } : null);
const language = code => (languages[code] ? { code, ...languages[code] } : null);
const allCountries = () => Object.keys(countries).map(country);
const continent = code => (continents[code] ? { code, name: continents[code] } : null);

module.exports = createSchema({
  typeDefs: `
    type Continent { code: ID! name: String! countries: [Country!]! }
    type Language { code: ID! name: String! native: String! countries: [Country!]! }
    type Country { code: ID! name: String! native: String! emoji: String! capital: String continent: Continent! languages: [Language!]! }
    type Query {
      countries: [Country!]!  country(code: ID!): Country
      languages: [Language!]!  language(code: ID!): Language
      continents: [Continent!]!  continent(code: ID!): Continent
    }
  `,
  resolvers: {
    Query: {
      countries: allCountries,
      country: (_, { code }) => country(code.toUpperCase()),
      languages: () => Object.keys(languages).map(language),
      language: (_, { code }) => language(code.toLowerCase()),
      continents: () => Object.keys(continents).map(continent),
      continent: (_, { code }) => continent(code.toUpperCase()),
    },
    Country: {
      emoji: c => getEmojiFlag(c.code),
      continent: c => continent(c.continent),
      languages: c => c.languages.map(language).filter(Boolean),
    },
    Continent: { countries: x => allCountries().filter(c => c.continent === x.code) },
    Language: { countries: x => allCountries().filter(c => c.languages.includes(x.code)) },
  },
});
