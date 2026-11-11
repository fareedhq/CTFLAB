const steps = [
  {
    number: '01',
    title: 'Pelajari konsepnya',
    text: 'Materi singkat untuk memahami cara kerja aplikasi dan mengenali kelemahan yang akan diuji.',
  },
  {
    number: '02',
    title: 'Buktikan di lab',
    text: 'Uji aplikasi latihan langsung dari browser. Gunakan petunjuk saat membutuhkan arah.',
  },
  {
    number: '03',
    title: 'Pahami perbaikannya',
    text: 'Submit flag, buka pembahasan, lalu pelajari bagaimana mencegah celah yang kamu temukan.',
  },
];

export default function LearningMethod() {
  return (
    <section className="method-section" id="metode">
      <div className="landing-section-heading">
        <div>
          <p className="landing-kicker">CARA BELAJAR</p>
          <h2>
            Pengetahuan yang <span>dibuktikan lewat praktik.</span>
          </h2>
        </div>
      </div>
      <div className="method-steps">
        {steps.map((step) => (
          <article key={step.number}>
            <span>{step.number}</span>
            <h3>{step.title}</h3>
            <p>{step.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
