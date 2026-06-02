import { Link } from 'react-router-dom';

const HomePage = () => (
  <div className="relative min-h-screen bg-panelSoft text-ink font-sans">
    <div className="mx-auto flex min-h-screen max-w-7xl flex-col items-center justify-center px-6 py-12 lg:px-8 text-center">
      <div className="max-w-4xl">
        <p className="mb-6 inline-flex rounded-full border border-brand/20 bg-brandLight px-5 py-2 text-sm font-bold text-brand uppercase tracking-wider shadow-sm">
          Talento BRC · Formación y Transición Energética
        </p>
        <h1 className="text-5xl font-extrabold tracking-tight text-ink sm:text-6xl lg:text-7xl leading-tight">
          Transforma tu experiencia hacia la <span className="text-brand">siguiente industria</span>
        </h1>
        <p className="mt-8 mx-auto max-w-2xl text-lg leading-8 text-slate-600 font-medium">
          Conectamos talento del sector petrolero y oficios industriales con rutas de aprendizaje (reskilling), certificaciones y empleos en energías renovables, turismo sostenible y servicios digitales.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <Link to="/auth" className="rounded-xl bg-brand px-8 py-4 font-bold text-white shadow-md transition hover:bg-teal-800">
            Comenzar mi transición
          </Link>
          <Link to="/dashboard" className="rounded-xl border border-slate-300 bg-white px-8 py-4 font-bold text-slate-700 shadow-sm transition hover:bg-slate-50">
            Explorar plataforma
          </Link>
        </div>
      </div>

      <div className="mt-20 grid gap-6 sm:grid-cols-3 max-w-5xl w-full text-left">
        {[
          ['Registro Inteligente', 'Onboarding simple para identificar tu experiencia previa y habilidades base.'],
          ['Rutas de Aprendizaje', 'Cursos del SENA y locales sugeridos para cerrar tus brechas de conocimiento.'],
          ['Oportunidades Laborales', 'Vacantes reales en la región alineadas a tu nuevo perfil profesional.'],
        ].map(([title, text]) => (
          <div key={title} className="panel p-6 hover:shadow-md transition">
            <h3 className="font-bold text-ink text-lg">{title}</h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">{text}</p>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default HomePage;
