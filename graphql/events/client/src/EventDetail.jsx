import { useEffect } from 'react';
import { useQuery } from '@apollo/client';
import { useParams } from 'react-router-dom';
import { EVENT, PARTICIPANT_ADDED } from './queries';

export default function EventDetail() {
  const { id } = useParams();
  const { data, loading, error, subscribeToMore } = useQuery(EVENT, { variables: { id }, fetchPolicy: 'cache-and-network' });

  useEffect(
    () =>
      subscribeToMore({
        document: PARTICIPANT_ADDED,
        variables: { event_id: id },
        updateQuery: (prev, { subscriptionData }) => {
          const added = subscriptionData.data?.participantAdded;
          if (!added || prev.event.participants.some(p => p.id === added.id)) return prev;
          return { event: { ...prev.event, participants: [...prev.event.participants, added] } };
        },
      }),
    [id, subscribeToMore],
  );

  if (error) return <p className="error">{error.message}</p>;
  if (loading && !data) return <p>Yükleniyor...</p>;
  const e = data.event;

  return (
    <>
      <h1>{e.title}</h1>
      <p>{e.desc}</p>
      <p>{e.date} {e.from} - {e.to}</p>
      <p><strong>Sahibi:</strong> {e.user.username}</p>
      <p><strong>Konum:</strong> {e.location.name} ({e.location.desc})</p>
      <h3>Katılımcılar</h3>
      <ul>{e.participants.map(p => <li key={p.id}>{p.username}</li>)}</ul>
    </>
  );
}
