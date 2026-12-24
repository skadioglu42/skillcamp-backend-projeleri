import { useEffect, useRef, useState } from 'react';
import { gql, useMutation, useQuery } from '@apollo/client';

const MESSAGES = gql`
  query Messages { messages { id text createdAt } }
`;
const SENT = gql`
  subscription MessageSent { messageSent { id text createdAt } }
`;
const SEND = gql`
  mutation Send($text: String!) { sendMessage(text: $text) { id } }
`;

export default function App() {
  const [text, setText] = useState('');
  const { data, error, subscribeToMore } = useQuery(MESSAGES);
  const [send, { loading, error: sendError }] = useMutation(SEND);
  const end = useRef(null);

  useEffect(
    () =>
      subscribeToMore({
        document: SENT,
        updateQuery: (prev, { subscriptionData }) => {
          const m = subscriptionData.data?.messageSent;
          if (!m || prev.messages.some(x => x.id === m.id)) return prev;
          return { messages: [...prev.messages, m] };
        },
      }),
    [subscribeToMore],
  );
  useEffect(() => end.current?.scrollIntoView(), [data]);

  const submit = async e => {
    e.preventDefault();
    if (!text.trim()) return;
    try {
      await send({ variables: { text } });
      setText('');
    } catch {
      // hata aşağıda gösterilir
    }
  };

  return (
    <>
      <h1>Anonim Sohbet</h1>
      <div className="messages">
        {data?.messages.map(m => (
          <p key={m.id}><small>{new Date(m.createdAt).toLocaleTimeString('tr-TR')}</small> {m.text}</p>
        ))}
        <div ref={end} />
      </div>
      {(error || sendError) && <p className="error">{(error || sendError).message}</p>}
      <form onSubmit={submit}>
        <input value={text} maxLength={500} onChange={e => setText(e.target.value)} placeholder="Mesajınız" />
        <button disabled={loading}>Gönder</button>
      </form>
    </>
  );
}
