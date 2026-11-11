import type { FormEvent } from 'react';
import Icon from '@/components/Icon';
type Props = {
  started: boolean;
  solved: boolean;
  flag: string;
  busy: boolean;
  feedback: string;
  success: boolean;
  onFlagChange: (value: string) => void;
  onSubmit: (event: FormEvent) => void;
};
export default function FlagForm({
  started,
  solved,
  flag,
  busy,
  feedback,
  success,
  onFlagChange,
  onSubmit,
}: Props) {
  return (
    <aside className="submission-panel">
      <div className="submit-icon">
        <Icon name="flag" size={25} />
      </div>
      <h2>{solved ? 'Misi selesai!' : 'Temukan flag pertamamu.'}</h2>
      <p>Flag adalah bukti bahwa kamu berhasil menyelesaikan misi lab.</p>
      <form onSubmit={onSubmit}>
        <label htmlFor="flag">Flag jawaban</label>
        <input
          id="flag"
          autoComplete="off"
          spellCheck={false}
          placeholder="CYBERLAB{...}"
          value={flag}
          maxLength={150}
          onChange={(e) => onFlagChange(e.target.value)}
          required
          disabled={busy}
        />
        <button className="button primary full" disabled={busy || !flag.trim()}>
          {busy ? 'Memeriksa...' : 'Submit flag'}
          <Icon name="arrow" size={16} />
        </button>
      </form>
      {solved ? (
        <p className="small-text green">
          ✓ Selamat! Flag untuk room ini telah berhasil di-submit.
        </p>
      ) : (
        <p className="small-text">
          Masukkan flag berformat CYBERLAB&#123;...&#125; yang diperoleh dari lab.
        </p>
      )}
      {feedback && (
        <div role="status" className={`feedback ${success ? 'success' : 'error'}`}>
          {feedback}
        </div>
      )}
      <div className="reward">
        <span>Reward penyelesaian</span>
        <strong>
          <Icon name="bolt" size={16} />
          100 poin
        </strong>
      </div>
      <div className="scope-note">
        <Icon name="shield" size={17} />
        <p>
          Eksplorasi hanya pada aplikasi lab. Platform utama CyberLab bukan target
          latihan.
        </p>
      </div>
      <p className="small-text">
        Sesi demo • Poin diberikan sekali per room. Belum tersinkron ke akun.
      </p>
    </aside>
  );
}
