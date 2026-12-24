const schema = require('./schema');
const serve = require('./serve');

const port = process.env.PORT || 4000;
serve(schema).listen(port, () => console.log(`http://localhost:${port}/graphql`));
