import { gql, useQuery } from '@apollo/client';
import { useSearchParams } from 'react-router-dom';

const CHARACTERS = gql`
  query Characters($page: Int, $filter: FilterCharacter) {
    characters(page: $page, filter: $filter) {
      info { pages count }
      results { id name image species gender location { name } }
    }
  }
`;

const LOCATIONS = gql`
  query Locations {
    locations { results { id name } }
  }
`;

const GENDERS = ['Female', 'Male', 'Genderless', 'unknown'];
const SPECIES = ['Human', 'Alien', 'Humanoid', 'Robot', 'Animal', 'Mythological Creature', 'Cronenberg'];

export default function App() {
  const [params, setParams] = useSearchParams();
  const page = Number(params.get('page')) || 1;
  const name = params.get('name') || '';
  const gender = params.get('gender') || '';
  const species = params.get('species') || '';
  const location = params.get('location') || '';

  // API karakterleri konuma göre süzemediği için konum seçilince o konumun sakinleri sorgulanır.
  const byLocation = useQuery(
    gql`
      query Residents($id: ID!) {
        location(id: $id) { residents { id name image species gender location { name } } }
      }
    `,
    { variables: { id: location }, skip: !location },
  );
  const all = useQuery(CHARACTERS, { variables: { page, filter: { name, gender, species } }, skip: !!location });
  const locations = useQuery(LOCATIONS);

  const set = (key, value) => {
    const next = new URLSearchParams(params);
    value ? next.set(key, value) : next.delete(key);
    if (key !== 'page') next.delete('page');
    setParams(next);
  };

  const { loading, error } = location ? byLocation : all;
  let items = all.data?.characters?.results ?? [];
  let pages = all.data?.characters?.info.pages ?? 1;
  if (location) {
    const matches = (byLocation.data?.location.residents ?? []).filter(
      c =>
        c.name.toLowerCase().includes(name.toLowerCase()) &&
        (!gender || c.gender === gender) &&
        (!species || c.species === species),
    );
    pages = Math.max(1, Math.ceil(matches.length / 20));
    items = matches.slice((page - 1) * 20, page * 20);
  }

  return (
    <>
      <h1>Rick and Morty</h1>
      <input placeholder="Karakter ara" value={name} onChange={e => set('name', e.target.value)} />
      <select value={gender} onChange={e => set('gender', e.target.value)}>
        <option value="">Cinsiyet</option>
        {GENDERS.map(g => <option key={g}>{g}</option>)}
      </select>
      <select value={species} onChange={e => set('species', e.target.value)}>
        <option value="">Tür</option>
        {SPECIES.map(s => <option key={s}>{s}</option>)}
      </select>
      <select value={location} onChange={e => set('location', e.target.value)}>
        <option value="">Konum</option>
        {locations.data?.locations.results.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
      </select>
      <button onClick={() => setParams({})}>Temizle</button>

      {loading && <p>Yükleniyor...</p>}
      {error && <p className="error">{error.message}</p>}
      {!loading && !items.length && <p>Sonuç yok.</p>}
      <div className="grid">
        {items.map(c => (
          <div className="card" key={c.id}>
            <img src={c.image} alt={c.name} />
            <h3>{c.name}</h3>
            <small>{c.species} · {c.gender} · {c.location.name}</small>
          </div>
        ))}
      </div>
      <p>
        <button disabled={page <= 1} onClick={() => set('page', String(page - 1))}>Önceki</button>{' '}
        {page} / {pages}{' '}
        <button disabled={page >= pages} onClick={() => set('page', String(page + 1))}>Sonraki</button>
      </p>
    </>
  );
}
