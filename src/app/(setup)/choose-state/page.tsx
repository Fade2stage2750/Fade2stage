import { cookies } from 'next/headers';
import { STATE_COOKIE, STATE_LIST, toStateCode } from '@/lib/states';
import { chooseStateAction } from './actions';

export const metadata = { title: 'Where are you filming? · Fade2stage' };

export default async function ChooseState({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  const current = toStateCode((await cookies()).get(STATE_COOKIE)?.value);
  return (
    <form className="auth-form" action={chooseStateAction}>
      <h1>Where are you filming?</h1>
      <p className="sub">Each state has its own film incentive. Pick the state for this production. You can change it later.</p>
      {error === 'pick' && <div className="banner warn" role="alert"><div><b>Pick a state to continue.</b></div></div>}
      <fieldset className="state-pick">
        <legend className="sr">State</legend>
        {STATE_LIST.map(s => (
          <label key={s.code} className="state-opt">
            <input type="radio" name="state" value={s.code} defaultChecked={current === s.code} required />
            <span>
              <b>{s.name}{!s.rulesReady && <span className="chip grey">Coming soon</span>}</b>
              <small>{s.blurb}</small>
            </span>
          </label>
        ))}
      </fieldset>
      <p className="state-more">More states with film incentives are on the way.</p>
      {next && <input type="hidden" name="next" value={next} />}
      <button className="btn pri">Continue</button>
    </form>
  );
}
