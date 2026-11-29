import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import '../styles/sim-civics-tokens.css';
import '../components/SubscribeForm.css';
import './SignUp.css';
import './SimulationAdmin.css';

const KEY_LENGTH = 64;

type Status = 'checking' | 'signed-out' | 'signed-in';

// The Simulation Administrator logs in with a 64-character key (kept in a password manager), not an account.
export default function SimulationAdmin() {
  const uid = useId();
  const [status, setStatus] = useState<Status>('checking');
  const [key, setKey] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const keyInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch('/api/sim-admin/me')
      .then((r) => r.json())
      .then((d) => setStatus(d.admin ? 'signed-in' : 'signed-out'))
      .catch(() => setStatus('signed-out'));
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (sending) return;
    // Read the field directly: some password managers fill it without telling React.
    const typed = (keyInput.current?.value ?? key).trim();
    setKey(typed);
    if (typed.length !== KEY_LENGTH) {
      setError(`The key must be exactly ${KEY_LENGTH} characters. This one is ${typed.length}.`);
      return;
    }
    setSending(true);
    setError('');
    try {
      const res = await fetch('/api/sim-admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: typed }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setKey('');
        setStatus('signed-in');
      } else {
        setError(data.error ?? 'Something went wrong. Please try again.');
      }
    } catch {
      setError('Network error. Please try again.');
    }
    setSending(false);
  }

  async function logOut() {
    await fetch('/api/sim-admin/logout', { method: 'POST' }).catch(() => {});
    setStatus('signed-out');
  }

  return (
    <main className='sc-signup'>
      <div className='sc-signup__inner'>
        <div className='sc-heading'>
          <h1>Simulation Administrator</h1>
          <span className='sc-heading__rule' aria-hidden='true' />
        </div>

        {status === 'checking' && <div aria-busy='true' style={{ minHeight: '40vh' }} />}

        {status === 'signed-out' && (
          <div className='sc-signup__body'>
            <section className='sc-signup__intro'>
              <div className='sc-signup__bar' aria-hidden='true' />
              <h2>Run the simulation</h2>
              <p>
                This page is for the Simulation Administrator only. Log in with your administrator key to run the
                Wimbishville simulation and keep the stats on the <Link to='/simulation'>Simulation page</Link> up to
                date.
              </p>
            </section>

            <form className='sc-form' onSubmit={onSubmit}>
              <h2 className='sc-form__title'>Simulation Login</h2>

              {/* Lets password managers file the key under a fixed name. */}
              <input
                type='text'
                name='username'
                autoComplete='username'
                value='Simulation Administrator'
                readOnly
                hidden
              />

              <div className='sc-field'>
                <label htmlFor={`${uid}-key`}>Administrator key</label>
                <input
                  id={`${uid}-key`}
                  name='password'
                  type='password'
                  required
                  ref={keyInput}
                  aria-describedby={`${uid}-count`}
                  autoComplete='current-password'
                  spellCheck={false}
                  placeholder={`Your ${KEY_LENGTH}-character key`}
                  value={key}
                  onChange={(e) => setKey(e.target.value)}
                />
              </div>

              <button
                type='submit'
                className='sc-form__submit'
                disabled={sending}
              >
                {sending ? 'Checking…' : 'Log in'}
              </button>

              {error && <p role='alert' className='sc-form__error'>{error}</p>}
            </form>
          </div>
        )}

        {status === 'signed-in' && (
          <section className='sc-simadmin'>
            <p className='sc-simadmin__welcome'>You're logged in as the Simulation Administrator.</p>
            <div className='sc-simadmin__panel'>
              <h2>Simulation controls</h2>
              <p>The simulation will run here once it moves over from Unity.</p>
            </div>
            <button type='button' className='sc-simadmin__logout' onClick={logOut}>
              Log out
            </button>
          </section>
        )}
      </div>
    </main>
  );
}
