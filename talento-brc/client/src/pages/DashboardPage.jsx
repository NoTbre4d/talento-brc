import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import StatCard from '../components/StatCard';

const Skeleton = ({ className }) => (
  <div className={`animate-pulse rounded-2xl bg-slate-200 ${className}`} />
);

const DashboardPage = () => {
  const [profile, setProfile] = useState(null);
  const [recommendations, setRecommendations] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const profileResponse = await api.get('/users/profile');
        setProfile(profileResponse.data);

        const [recResponse, jobsResponse, coursesResponse] = await Promise.all([
          api.get(`/recommendations/${profileResponse.data.user.id}`).catch(() => ({ data: null })),
          api.get('/jobs'),
          api.get('/courses'),
        ]);

        setRecommendations(recResponse.data);
        setJobs(jobsResponse.data.jobs || []);
        setCourses(coursesResponse.data.courses || []);
      } catch {
        setError('No se pudo cargar el tablero.');
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-28" />)}
        </div>
        <div className="grid gap-6 xl:grid-cols-[1.35fr_0.65fr]">
          <Skeleton className="h-72" />
          <Skeleton className="h-72" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center rounded-[2rem] border border-red-200 bg-red-50 p-12 text-center">
        <p className="text-4xl">⚠️</p>
        <p className="mt-4 text-lg font-semibold text-red-600">{error}</p>
        <button onClick={() => window.location.reload()} className="mt-6 rounded-xl bg-brand px-6 py-2 text-sm font-bold text-white shadow-sm hover:bg-teal-800">
          Reintentar
        </button>
      </div>
    );
  }

  const profileData = profile?.profile;
  const skillCount = profile?.skills?.length || 0;
  const topPath = recommendations?.learningPaths?.[0];
  const suggestedCourses = recommendations?.suggestedCourses || topPath?.courses?.slice(0, 4) || [];

  const formatSalary = (val) =>
    val ? `$${Number(val).toLocaleString('es-CO')}` : '—';

  return (
    <div className="space-y-6 text-slate-100">
      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard
          label="Habilidades"
          value={skillCount}
          hint="Tu base de perfil"
          color="brand"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>}
        />
        <StatCard
          label="Readiness"
          value={`${profileData?.readinessScore ?? 0}%`}
          hint="Progreso al sector objetivo"
          color="accent"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>}
        />
        <StatCard
          label="Empleos activos"
          value={jobs.length}
          hint="Vacantes disponibles"
          color="purple"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>}
        />
        <StatCard
          label="Cursos"
          value={courses.length}
          hint="Ruta de reskilling"
          color="green"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>}
        />
      </div>

      {/* Ruta prioritaria + Perfil */}
      <section className="grid gap-6 xl:grid-cols-[1.35fr_0.65fr]">
        <div className="panel p-6">
          <p className="text-xs uppercase tracking-widest text-brand font-semibold">Tu ruta prioritaria</p>
          {topPath ? (
            <>
              <h3 className="mt-2 text-2xl font-bold text-ink">{topPath.nombre}</h3>
              <div className="mt-2 flex items-center gap-3">
                <div className="flex-1 h-2.5 rounded-full bg-slate-100">
                  <div
                    className="h-2.5 rounded-full bg-brand transition-all"
                    style={{ width: `${topPath.scoreMatch}%` }}
                  />
                </div>
                <span className="text-sm font-bold text-brand">{topPath.scoreMatch}% match</span>
              </div>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">{topPath.gapSummary || topPath.descripcion}</p>
              {topPath.missingSkills?.length > 0 && (
                <div className="mt-4">
                  <p className="text-xs text-slate-500 mb-2 font-medium">Habilidades que te faltan:</p>
                  <div className="flex flex-wrap gap-2">
                    {topPath.missingSkills.slice(0, 5).map((skill) => (
                      <span key={skill} className="rounded-lg border border-accentLight bg-accentLight px-3 py-1 text-xs text-accent font-medium">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {suggestedCourses.slice(0, 4).map((course) => (
                  <div key={course.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4 hover:bg-slate-100 transition">
                    <p className="text-xs uppercase tracking-wider text-slate-500 font-semibold">Curso</p>
                    <h4 className="mt-1 text-sm font-bold text-ink leading-snug">{course.nombre}</h4>
                    <p className="mt-1 text-xs text-slate-600">{course.proveedor} · {course.duracionH}h</p>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="mt-6 flex flex-col items-center py-8 text-center">
              <p className="text-4xl">🎯</p>
              <p className="mt-3 text-slate-600">Completa tu perfil para recibir recomendaciones personalizadas.</p>
              <Link to="/profile" className="mt-4 rounded-xl bg-brand px-6 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-teal-800">
                Completar perfil
              </Link>
            </div>
          )}
        </div>

        <div className="panel p-6 flex flex-col">
          <p className="text-xs uppercase tracking-widest text-brand font-semibold">Tu perfil</p>
          <h3 className="mt-2 text-xl font-bold text-ink">{profile?.user?.nombre}</h3>

          {/* Readiness bar */}
          <div className="mt-4">
            <div className="flex justify-between text-xs mb-1 font-medium">
              <span className="text-slate-600">Readiness Score</span>
              <span className="text-brand font-bold">{profileData?.readinessScore ?? 0}%</span>
            </div>
            <div className="h-2.5 rounded-full bg-slate-100">
              <div
                className="h-2.5 rounded-full bg-brand transition-all"
                style={{ width: `${profileData?.readinessScore ?? 0}%` }}
              />
            </div>
          </div>

          <div className="mt-5 space-y-2.5 text-sm flex-1">
            {[
              ['Profesión', profileData?.profesionActual || 'No definida'],
              ['Sector origen', profileData?.sectorOrigen || 'No definido'],
              ['Sector destino', profileData?.sectorDestino || 'renovables'],
              ['Ubicación', profileData?.ubicacion || 'No definida'],
              ['Disponibilidad', profileData?.disponibilidad || '—'],
            ].map(([key, val]) => (
              <div key={key} className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2">
                <span className="text-slate-500 font-medium">{key}</span>
                <span className="text-right text-ink font-semibold">{val}</span>
              </div>
            ))}
          </div>

          <Link to="/profile" className="mt-5 block rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-center text-sm font-bold text-slate-700 transition hover:bg-slate-50 shadow-sm">
            Editar perfil
          </Link>
        </div>
      </section>

      {/* Recomendaciones + Empleos destacados */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="panel p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-lg font-bold text-ink">Rutas recomendadas</h3>
            <Link to="/paths" className="text-sm font-semibold text-brand hover:underline">Ver todas →</Link>
          </div>
          <div className="space-y-3">
            {recommendations?.learningPaths?.length ? (
              recommendations.learningPaths.map((item) => (
                <div key={item.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4 hover:border-slate-300 transition">
                  <div className="flex items-center justify-between gap-3">
                    <h4 className="text-sm font-bold text-ink leading-snug">{item.nombre}</h4>
                    <span className="shrink-0 rounded-lg bg-brandLight px-2 py-1 text-xs font-bold text-brand">{item.scoreMatch}%</span>
                  </div>
                  <div className="mt-2 h-2 rounded-full bg-slate-200">
                    <div className="h-2 rounded-full bg-brand transition-all" style={{ width: `${item.scoreMatch}%` }} />
                  </div>
                  <p className="mt-2 text-sm text-slate-600 line-clamp-2">{item.gapSummary}</p>
                </div>
              ))
            ) : (
              <div className="py-8 text-center">
                <p className="text-3xl">📚</p>
                <p className="mt-3 text-sm text-slate-500 font-medium">Agrega habilidades a tu perfil para ver rutas.</p>
              </div>
            )}
          </div>
        </div>

        <div className="panel p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-lg font-bold text-ink">Empleos destacados</h3>
            <Link to="/jobs" className="text-sm font-semibold text-brand hover:underline">Ver todos →</Link>
          </div>
          <div className="space-y-3">
            {recommendations?.jobs?.length ? (
              recommendations.jobs.slice(0, 4).map((job) => (
                <div key={job.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4 hover:border-slate-300 transition">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h4 className="text-sm font-bold text-ink">{job.titulo}</h4>
                      <p className="text-xs text-slate-600 font-medium">{job.empresa} · {job.ubicacion}</p>
                    </div>
                    <span className="shrink-0 rounded-lg bg-accentLight px-2 py-1 text-xs font-bold text-accent">{job.scoreMatch}%</span>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <span className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-600">{job.sector}</span>
                    <span className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-600">{formatSalary(job.salarioMin)}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-8 text-center">
                <p className="text-3xl">💼</p>
                <p className="mt-3 text-sm text-slate-500 font-medium">No hay empleos recomendados aún.</p>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default DashboardPage;
