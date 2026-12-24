import { Link, Route, Routes } from 'react-router-dom';
import EventList from './EventList';
import EventDetail from './EventDetail';
import NewEvent from './NewEvent';

export default function App() {
  return (
    <>
      <nav>
        <Link to="/">Etkinlikler</Link> | <Link to="/new">Yeni etkinlik</Link>
      </nav>
      <Routes>
        <Route path="/" element={<EventList />} />
        <Route path="/new" element={<NewEvent />} />
        <Route path="/events/:id" element={<EventDetail />} />
      </Routes>
    </>
  );
}
