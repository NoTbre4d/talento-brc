import { useEffect, useState } from 'react';
import api from '../services/api';

const DIFFICULTY_CONFIG = {
  baja:  { label: 'Baja',   color: 'text-emerald-700 border-emerald-200 bg-emerald-50' },
  media: { label: 'Media',  color: 'text-orange-700 border-orange-200 bg-orange-50' },
  alta:  { label: 'Alta',   color: 'text-red-700 border-red-200 bg-red-50' },
};

const LearningPathsPage = () => {
  const [recommendations, setRecommendations] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState({});
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const profileResponse = await api.get('/users/profile');
        const recResponse = await api.get(`/recommendations/${profileResponse.data.user.id}`);
        setRecommendations(recResponse.data);
      } catch {
        setError('No se pudieron cargar las rutas.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const toggle = (id) => setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  if (loading) {
    return (
      <div className="grid gap-6 xl:grid-cols-2">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-64 animate-pulse rounded-2xl bg-slate-200" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center rounded-[2rem] border border-red-200 bg-red-50 p-16 text-center">
        <p className="text-4xl">⚠️</p>
        <p className="mt-4 font-semibold text-red-600">{error}</p>
      </div>
    );
  }

  const paths = recommendations?.learningPaths || [];

  if (paths.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-[2rem] border border-slate-200 bg-white py-24 text-center">
        <p className="text-5xl">🗺️</p>
        <h3 className="mt-4 text-xl font-bold text-ink">Sin rutas por ahora</h3>
        <p className="mt-2 text-slate-600 font-medium">Completa tu perfil y agrega habilidades para recibir rutas personalizadas.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      {paths.map((path, idx) => {
        const diff = DIFFICULTY_CONFIG[path.dificultad] || DIFFICULTY_CONFIG.media;
        const isOpen = expanded[path.id];

        return (
          <article
            key={path.id}
            className={`panel p-6 transition-all hover:shadow-md ${idx === 0 ? 'xl:col-span-2' : ''}`}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div className="min-w-0">
                <p className="text-xs uppercase tracking-widest text-slate-500 font-bold">Ruta sugerida #{idx + 1}</p>
                <h3 className="mt-1 text-xl font-bold text-ink leading-snug">{path.nombre}</h3>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className={`rounded-full border px-3 py-1 text-xs font-bold ${diff.color}`}>
                  {diff.label}
                </span>
                <span className="rounded-full bg-brandLight px-3 py-1 text-sm font-bold text-brand">
                  {path.scoreMatch}% Match
                </span>
              </div>
            </div>

            {/* Progress bar */}
            <div className="mt-4 flex items-center gap-3">
              <div className="flex-1 h-2.5 rounded-full bg-slate-200">
                <div
                  className="h-2.5 rounded-full bg-brand transition-all duration-700"
                  style={{ width: `${path.scoreMatch}%` }}
                />
              </div>
              <span className="text-xs text-slate-600 font-semibold shrink-0">{path.duracionSemanas || '?'} sem.</span>
            </div>

            {/* Info chips */}
            <div className="mt-4 flex flex-wrap gap-2">
              {path.sectorOrigen && (
                <span className="rounded-md border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600">
                  Desde: {path.sectorOrigen}
                </span>
              )}
              {path.sectorDestino && (
                <span className="rounded-md border border-brand/20 bg-brandLight px-3 py-1 text-xs font-bold text-brand">
                  Hacia: {path.sectorDestino}
                </span>
              )}
            </div>

            {/* Gap summary */}
            {path.gapSummary && (
              <p className="mt-4 text-sm text-slate-600 leading-relaxed font-medium">{path.gapSummary}</p>
            )}

            {/* Missing skills */}
            {path.missingSkills?.length > 0 && (
              <div className="mt-5">
                <p className="text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">Habilidades que desarrollarás:</p>
                <div className="flex flex-wrap gap-2">
                  {path.missingSkills.slice(0, 6).map((skill) => (
                    <span key={skill} className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700 shadow-sm">
                      + {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Toggle cursos */}
            <button
              type="button"
              onClick={() => toggle(path.id)}
              className="mt-6 flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-5 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-100"
            >
              <span>📚 Ver plan de estudio ({path.courses?.length || 0} módulos)</span>
              <span className={`transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}>▼</span>
            </button>

            {/* Cursos expandidos */}
            {isOpen && (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {path.courses?.map((course) => (
                  <div
                    key={course.id}
                    className={`rounded-xl border p-4 transition-colors ${
                      course.obligatorio
                        ? 'border-brand/30 bg-brandLight/50'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className={`text-xs font-bold ${course.obligatorio ? 'text-brand' : 'text-slate-500'}`}>
                          {course.obligatorio ? '⭐ Requisito' : 'Opcional'} · Paso {course.orden}
                        </p>
                        <h4 className="mt-1.5 text-sm font-bold text-ink leading-snug">{course.nombre}</h4>
                        <p className="mt-1 text-xs text-slate-600 font-medium">{course.proveedor}</p>
                      </div>
                      <span className="shrink-0 rounded bg-slate-100 px-2 py-1 text-xs font-bold text-slate-600">{course.duracionH}h</span>
                    </div>
                    {course.skills?.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {course.skills.slice(0, 3).map((s) => (
                          <span key={s} className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600 border border-slate-200">{s}</span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
};

export default LearningPathsPage;
