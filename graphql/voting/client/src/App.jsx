import { useEffect, useState } from 'react';
import { gql, useMutation, useQuery, useSubscription } from '@apollo/client';
import { Link, Route, Routes, useNavigate, useParams } from 'react-router-dom';

const FIELDS = gql`
  fragment QuestionFields on Question {
    id title totalVotes
    options { id text votes percent }
  }
`;
const QUESTIONS = gql`query Questions { questions { ...QuestionFields } } ${FIELDS}`;
const QUESTION = gql`query Question($id: ID!) { question(id: $id) { ...QuestionFields } } ${FIELDS}`;
const CREATED = gql`subscription Created { questionCreated { ...QuestionFields } } ${FIELDS}`;
const VOTED = gql`subscription Voted($id: ID!) { voted(questionId: $id) { ...QuestionFields } } ${FIELDS}`;
const CREATE = gql`mutation Create($title: String!, $options: [String!]!) { createQuestion(title: $title, options: $options) { id } }`;
const VOTE = gql`mutation Vote($q: ID!, $o: ID!) { vote(questionId: $q, optionId: $o) { ...QuestionFields } } ${FIELDS}`;

function List() {
  const { data, error, subscribeToMore } = useQuery(QUESTIONS, { fetchPolicy: 'cache-and-network' });

  useEffect(
    () =>
      subscribeToMore({
        document: CREATED,
        updateQuery: (prev, { subscriptionData }) => {
          const q = subscriptionData.data?.questionCreated;
          if (!q || prev.questions.some(x => x.id === q.id)) return prev;
          return { questions: [q, ...prev.questions] };
        },
      }),
    [subscribeToMore],
  );

  if (error) return <p className="error">{error.message}</p>;
  return (
    <>
      <NewQuestion />
      <h2>Sorular</h2>
      {data?.questions.map(q => (
        <div className="card" key={q.id}>
          <Link to={`/questions/${q.id}`}>{q.title}</Link> <small>{q.totalVotes} oy</small>
        </div>
      ))}
    </>
  );
}

function NewQuestion() {
  const [title, setTitle] = useState('');
  const [options, setOptions] = useState(['', '']);
  const [create, { loading, error }] = useMutation(CREATE);
  const navigate = useNavigate();

  const submit = async e => {
    e.preventDefault();
    try {
      const { data } = await create({ variables: { title, options } });
      navigate(`/questions/${data.createQuestion.id}`);
    } catch {
      // hata aşağıda gösterilir
    }
  };

  return (
    <form onSubmit={submit} className="card">
      <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Sorunuz" required />
      {options.map((value, i) => (
        <div key={i}>
          <input
            value={value}
            placeholder={`Seçenek ${i + 1}`}
            required={i < 2}
            onChange={e => setOptions(options.map((o, j) => (j === i ? e.target.value : o)))}
          />
        </div>
      ))}
      <button type="button" onClick={() => setOptions([...options, ''])}>Seçenek ekle</button>{' '}
      <button disabled={loading}>Oluştur</button>
      {error && <p className="error">{error.message}</p>}
    </form>
  );
}

function Detail() {
  const { id } = useParams();
  const [voted, setVoted] = useState(() => !!localStorage.getItem(`voted-${id}`));
  const { data, error } = useQuery(QUESTION, { variables: { id }, fetchPolicy: 'cache-and-network' });
  // Gelen veri aynı id ile Apollo önbelleğine yazıldığı için ekran kendiliğinden güncellenir.
  useSubscription(VOTED, { variables: { id } });
  const [vote, { loading }] = useMutation(VOTE);

  if (error) return <p className="error">{error.message}</p>;
  if (!data) return <p>Yükleniyor...</p>;
  const q = data.question;

  const choose = async optionId => {
    await vote({ variables: { q: id, o: optionId } });
    localStorage.setItem(`voted-${id}`, '1');
    setVoted(true);
  };

  return (
    <>
      <h2>{q.title}</h2>
      {q.options.map(o =>
        voted ? (
          <div className="card" key={o.id}>
            {o.text}: {o.votes} oy (%{o.percent.toFixed(1)})
            <div className="bar" style={{ width: `${o.percent}%` }} />
          </div>
        ) : (
          <p key={o.id}><button disabled={loading} onClick={() => choose(o.id)}>{o.text}</button></p>
        ),
      )}
      {voted && <small>Toplam {q.totalVotes} oy</small>}
    </>
  );
}

export default function App() {
  return (
    <>
      <h1><Link to="/">Oylama</Link></h1>
      <Routes>
        <Route path="/" element={<List />} />
        <Route path="/questions/:id" element={<Detail />} />
      </Routes>
    </>
  );
}
