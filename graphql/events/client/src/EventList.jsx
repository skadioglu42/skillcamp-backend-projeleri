import { useEffect } from 'react';
import { useQuery } from '@apollo/client';
import { Link } from 'react-router-dom';
import { EVENTS, EVENT_CREATED } from './queries';

export default function EventList() {
  const { data, loading, error, subscribeToMore } = useQuery(EVENTS, { fetchPolicy: 'cache-and-network' });

  useEffect(
    () =>
      subscribeToMore({
        document: EVENT_CREATED,
        updateQuery: (prev, { subscriptionData }) => {
          const created = subscriptionData.data?.eventCreated;
          if (!created || prev.events.some(e => e.id === created.id)) return prev;
          return { events: [created, ...prev.events] };
        },
      }),
    [subscribeToMore],
  );

  if (error) return <p className="error">{error.message}</p>;
  if (loading && !data) return <p>Yükleniyor...</p>;

  return (
    <>
      <h1>Etkinlikler</h1>
      {data.events.map(e => (
        <div className="card" key={e.id}>
          <h3><Link to={`/events/${e.id}`}>{e.title}</Link></h3>
          <p>{e.desc}</p>
          <small>{e.date} {e.from} - {e.to}</small>
        </div>
      ))}
    </>
  );
}
