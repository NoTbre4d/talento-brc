import { Link } from 'react-router-dom';

const NotFoundPage = () => (
  <div className="grid min-h-screen place-items-center bg-ink px-6 text-white">
    <div className="panel max-w-xl p-10 text-center">
      <p className="text-sm uppercase tracking-[0.3em] text-brand/80">404</p>
      <h1 className="mt-4 text-3xl font-black">La página no existe</h1>
      <p className="mt-3 text-slate-300">Vuelve al inicio o entra al tablero si ya tienes una sesión activa.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link to="/" className="rounded-full bg-brand px-5 py-3 font-bold text-ink">Inicio</Link>
        <Link to="/dashboard" className="rounded-full border border-white/15 bg-white/5 px-5 py-3 font-bold text-white">Dashboard</Link>
      </div>
    </div>
  </div>
);

export default NotFoundPage;
