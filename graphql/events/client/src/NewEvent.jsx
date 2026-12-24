import { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import { useNavigate } from 'react-router-dom';
import { ADD_EVENT, FORM_OPTIONS } from './queries';

const empty = { title: '', desc: '', date: '', from: '', to: '', location_id: '', user_id: '' };

export default function NewEvent() {
  const [form, setForm] = useState(empty);
  const { data } = useQuery(FORM_OPTIONS);
  const [addEvent, { loading, error }] = useMutation(ADD_EVENT);
  const navigate = useNavigate();

  const field = name => ({
    name,
    value: form[name],
    required: true,
    disabled: loading,
    onChange: e => setForm({ ...form, [name]: e.target.value }),
  });

  const submit = async e => {
    e.preventDefault();
    try {
      await addEvent({ variables: { data: form } });
      navigate('/');
    } catch {
      // hata aşağıda gösterilir
    }
  };

  return (
    <form onSubmit={submit}>
      <h1>Yeni etkinlik</h1>
      <p><input placeholder="Başlık" {...field('title')} /></p>
      <p><textarea placeholder="Açıklama" {...field('desc')} /></p>
      <p>
        <input type="date" {...field('date')} />
        <input type="time" {...field('from')} />
        <input type="time" {...field('to')} />
      </p>
      <p>
        <select {...field('location_id')}>
          <option value="">Konum seçin</option>
          {data?.locations.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
        <select {...field('user_id')}>
          <option value="">Kullanıcı seçin</option>
          {data?.users.map(u => <option key={u.id} value={u.id}>{u.username}</option>)}
        </select>
      </p>
      {error && <p className="error">{error.message}</p>}
      <button disabled={loading}>{loading ? '⏳ Gönderiliyor...' : 'Kaydet'}</button>
    </form>
  );
}
