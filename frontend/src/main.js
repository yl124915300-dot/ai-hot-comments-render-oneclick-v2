import './styles.css';

const app = document.querySelector('#app');

app.innerHTML = `
  <main class="page">
    <section class="hero">
      <p class="eyebrow">AI comment generator</p>
      <h1>Generate short comments from one topic</h1>
      <p class="intro">
        Frontend is now a standalone Vite app. Backend is a separate Express API.
      </p>
    </section>

    <section class="panel">
      <label class="field">
        <span>Topic</span>
        <textarea id="prompt" rows="6" placeholder="Enter the video topic, angle, or key facts"></textarea>
      </label>

      <div class="row">
        <label class="field">
          <span>Tone</span>
          <select id="tone">
            <option value="sharp and natural">Sharp and natural</option>
            <option value="light and witty">Light and witty</option>
            <option value="warm and supportive">Warm and supportive</option>
            <option value="direct and businesslike">Direct and businesslike</option>
          </select>
        </label>

        <label class="field small">
          <span>Length</span>
          <input id="length" type="number" min="10" max="120" value="40" />
        </label>
      </div>

      <div class="actions">
        <button id="generate">Generate</button>
        <button id="health" class="secondary">Check backend</button>
      </div>

      <pre id="output" class="output">Result will appear here.</pre>
    </section>
  </main>
`;

const promptEl = document.querySelector('#prompt');
const toneEl = document.querySelector('#tone');
const lengthEl = document.querySelector('#length');
const outputEl = document.querySelector('#output');
const generateButton = document.querySelector('#generate');
const healthButton = document.querySelector('#health');

generateButton.addEventListener('click', async () => {
  outputEl.textContent = 'Generating...';

  try {
    const response = await fetch('/api/generate-hot-comment', {
      method: 'POST',
      headers: {
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        prompt: promptEl.value,
        tone: toneEl.value,
        length: Number(lengthEl.value || 40)
      })
    });

    const data = await response.json();
    outputEl.textContent = response.ok ? data.comment || '(empty response)' : JSON.stringify(data, null, 2);
  } catch (error) {
    outputEl.textContent = `Request failed: ${error.message}`;
  }
});

healthButton.addEventListener('click', async () => {
  outputEl.textContent = 'Checking backend...';

  try {
    const response = await fetch('/healthz');
    const data = await response.json();
    outputEl.textContent = JSON.stringify(data, null, 2);
  } catch (error) {
    outputEl.textContent = `Health check failed: ${error.message}`;
  }
});
