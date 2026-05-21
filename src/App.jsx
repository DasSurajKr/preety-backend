import { useState } from 'react';

const isImageKey = (key) => /image(url)?$/i.test(key);
const isImageValue = (value) => typeof value === 'string' && /(https?:\/\/.*\.(png|jpe?g|gif|webp|bmp|svg)|data:image\/)/i.test(value);

function JsonCard({ data, label }) {
  if (data === null || data === undefined) {
    return (
      <div className="json-item">
        <span className="json-key">{label}</span>: <span className="json-value null">null</span>
      </div>
    );
  }

  if (typeof data !== 'object') {
    return (
      <div className="json-item">
        {label && <span className="json-key">{label}</span>}
        {label ? ': ' : ''}
        <span className={`json-value ${typeof data}`}>{String(data)}</span>
      </div>
    );
  }

  if (Array.isArray(data)) {
    return (
      <div className="json-card array-card">
        {label && <div className="json-label">{label} [ ]</div>}
        <div className="json-array">
          {data.map((item, index) => (
            <JsonCard key={index} data={item} label={`${index}`} />
          ))}
        </div>
      </div>
    );
  }

  const imageKeys = Object.entries(data).filter(
    ([key, value]) => isImageKey(key) && isImageValue(value)
  );

  return (
    <div className="json-card object-card">
      {label && <div className="json-label">{label} {'{ }'}</div>}
      {imageKeys.length > 0 && (
        <div className="image-grid">
          {imageKeys.map(([key, value]) => (
            <div className="image-card" key={key}>
              <div className="image-label">{key}</div>
              <img src={value} alt={key} />
            </div>
          ))}
        </div>
      )}
      <div className="json-children">
        {Object.entries(data).map(([key, value]) => {
          if (imageKeys.some(([imageKey]) => imageKey === key)) {
            return null;
          }
          return <JsonCard key={key} data={value} label={key} />;
        })}
      </div>
    </div>
  );
}

export default function App() {
  const [url, setUrl] = useState('https://jsonplaceholder.typicode.com/posts/1');
  const [method, setMethod] = useState('GET');
  const [body, setBody] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submitRequest = async (event) => {
    event.preventDefault();
    setError('');
    setResult(null);
    setLoading(true);

    try {
      const options = { method };
      if (method === 'POST' && body.trim()) {
        options.headers = { 'Content-Type': 'application/json' };
        options.body = body;
      }

      const response = await fetch(url, options);
      const json = await response.json();
      setResult(json);
    } catch (err) {
      setError('Failed to fetch JSON from API. Check the URL and payload.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-shell">
      <header>
        <h1>API JSON Viewer</h1>
        <p>Enter an API endpoint, choose GET or POST, and preview the JSON result in card layout.</p>
      </header>

      <form className="api-form" onSubmit={submitRequest}>
        <label>
          API URL
          <input
            type="url"
            required
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://api.example.com/data"
          />
        </label>

        <div className="method-row">
          <label>
            <input
              type="radio"
              name="method"
              value="GET"
              checked={method === 'GET'}
              onChange={() => setMethod('GET')}
            />
            GET
          </label>
          <label>
            <input
              type="radio"
              name="method"
              value="POST"
              checked={method === 'POST'}
              onChange={() => setMethod('POST')}
            />
            POST
          </label>
        </div>

        {method === 'POST' && (
          <label>
            Request body (JSON)
            <textarea
              value={body}
              onChange={(event) => setBody(event.target.value)}
              placeholder='{"name":"value"}'
              rows="6"
            />
          </label>
        )}

        <button type="submit" disabled={loading}>
          {loading ? 'Fetching...' : 'Send Request'}
        </button>
      </form>

      {error && <div className="error-banner">{error}</div>}

      {result !== null && (
        <section className="result-panel">
          <h2>JSON Response</h2>
          <JsonCard data={result} />
        </section>
      )}
    </div>
  );
}
