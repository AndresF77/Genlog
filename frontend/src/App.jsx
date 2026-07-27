import { useState } from 'react';
import { searchCarriers } from './api';
import CitySearchForm from './components/CitySearchForm';
import CarrierList from './components/CarrierList';
import RouteMap from './components/RouteMap';
import './styles.css';

export default function App() {
  const [fromCity, setFromCity] = useState('');
  const [toCity, setToCity] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [results, setResults] = useState(null);

  async function handleSearch() {
    const trimmedFrom = fromCity.trim();
    const trimmedTo = toCity.trim();

    if (!trimmedFrom || !trimmedTo) {
      setError('Please enter both origin and destination cities.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data = await searchCarriers(trimmedFrom, trimmedTo);
      setResults(data);
      setFromCity(data.from_city);
      setToCity(data.to_city);
    } catch (err) {
      setResults(null);
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <h1>Genlogs Portal</h1>
          <p>Identify carriers with the highest truck volume between two cities.</p>
        </div>
      </header>

      <main className="main">
        <section className="search-panel">
          <CitySearchForm
            fromCity={fromCity}
            toCity={toCity}
            onFromChange={setFromCity}
            onToChange={setToCity}
            onSearch={handleSearch}
            loading={loading}
          />
          {error && <p className="error-text" role="alert">{error}</p>}
        </section>

        {loading && (
          <div className="loading" aria-live="polite">
            <div className="spinner" />
            <p>Searching carriers and loading routes…</p>
          </div>
        )}

        {!loading && results && (
          <div className="results">
            <RouteMap fromCity={results.from_city} toCity={results.to_city} />
            <CarrierList
              carriers={results.carriers}
              fromCity={results.from_city}
              toCity={results.to_city}
            />
          </div>
        )}
      </main>

      <footer className="footer">
        <p>Genlogs technical exercise — carrier volume simulation</p>
      </footer>
    </div>
  );
}
