import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const initialForm = {
  nombre: '',
  email: '',
  password: '',
  rol: 'worker',
};

const AuthPage = () => {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login, register } = useAuth();

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (mode === 'login') {
        await login({ email: form.email, password: form.password });
      } else {
        await register(form);
      }
      navigate('/dashboard');
    } catch (submissionError) {
      setError(submissionError.response?.data?.message || 'No se pudo completar la operación');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-panelSoft px-4 py-10 text-ink font-sans">
      <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-2 items-center">
        <section className="p-8 lg:p-12">
          <p className="text-sm font-bold uppercase tracking-widest text-brand">Talento BRC</p>
          <h1 className="mt-4 text-4xl font-extrabold text-ink leading-tight">Accede a tu tablero de transición</h1>
          <p className="mt-4 text-lg text-slate-600">
            Entra para ver tu perfil, descubrir rutas de aprendizaje y revisar oportunidades laborales adaptadas a tu progreso.
          </p>
          <div className="mt-10 space-y-6">
            {[
              ['Autenticación segura', 'Tus datos están protegidos y encriptados.'],
              ['Recomendación inteligente', 'Rutas basadas en brechas reales del mercado.'],
            ].map(([title, text]) => (
              <div key={title}>
                <h3 className="font-semibold text-ink">{title}</h3>
                <p className="mt-1 text-sm text-slate-600">{text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="panel p-8 sm:p-10">
          <div className="mb-8 flex gap-2 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-bold transition ${mode === 'login' ? 'bg-white text-ink shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Iniciar sesión
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-bold transition ${mode === 'register' ? 'bg-white text-ink shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Registrarme
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {mode === 'register' ? (
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">Nombre completo</label>
                <input name="nombre" value={form.nombre} onChange={handleChange} className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 outline-none focus:border-brand focus:ring-1 focus:ring-brand transition placeholder:text-slate-400 text-ink" placeholder="Pedro Pérez" />
              </div>
            ) : null}

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-700">Correo electrónico</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 outline-none focus:border-brand focus:ring-1 focus:ring-brand transition placeholder:text-slate-400 text-ink" placeholder="correo@ejemplo.com" />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-700">Contraseña</label>
              <input type="password" name="password" value={form.password} onChange={handleChange} className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 outline-none focus:border-brand focus:ring-1 focus:ring-brand transition placeholder:text-slate-400 text-ink" placeholder="••••••••" />
            </div>

            {mode === 'register' ? (
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">Tipo de cuenta</label>
                <select name="rol" value={form.rol} onChange={handleChange} className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 outline-none focus:border-brand focus:ring-1 focus:ring-brand transition text-ink">
                  <option value="worker">Trabajador / Profesional</option>
                  <option value="company">Empresa / Reclutador</option>
                  <option value="admin">Administrador Institucional</option>
                </select>
              </div>
            ) : null}

            {error ? <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 font-medium">{error}</p> : null}

            <button type="submit" disabled={loading} className="w-full mt-2 rounded-xl bg-brand px-4 py-3 font-bold text-white shadow-sm transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60">
              {loading ? 'Procesando...' : mode === 'login' ? 'Entrar' : 'Crear cuenta'}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};

export default AuthPage;
