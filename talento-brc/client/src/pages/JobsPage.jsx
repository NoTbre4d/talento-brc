import { useEffect, useState, useCallback } from 'react';
import api from '../services/api';

const SECTORS = [
  { value: '', label: 'Todos los sectores' },
  { value: 'renovables', label: '⚡ Renovables' },
  { value: 'turismo',    label: '🌿 Turismo' },
  { value: 'digital',   label: '💻 Digital' },
  { value: 'construccion', label: '🏗️ Construcción' },
  { value: 'otro',      label: '📦 Otro' },
];

const CONTRACT_LABELS = {
  fijo: 'Fijo',
  obra_labor: 'Obra & Labor',
  prestacion: 'Prestación',
  termino_indefinido: 'Término Indefinido',
};

const MODALITY_LABELS = {
  presencial: 'Presencial',
  remoto: 'Remoto',
  hibrido: 'Híbrido',
};

const formatSalary = (val) =>
  val ? `$${Number(val).toLocaleString('es-CO')}` : '—';

const JobsPage = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sectorFilter, setSectorFilter] = useState('');
  const [applying, setApplying] = useState(null);
  const [applied, setApplied] = useState(() => {
    try { return JSON.parse(localStorage.getItem('talento-brc-applied') || '[]'); } catch { return []; }
  });
  const [expandedJob, setExpandedJob] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = sectorFilter ? `?sector=${sectorFilter}` : '';
      const { data } = await api.get(`/jobs${params}`);
      setJobs(data.jobs || []);
    } finally {
      setLoading(false);
    }
  }, [sectorFilter]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    localStorage.setItem('talento-brc-applied', JSON.stringify(applied));
  }, [applied]);

  const handleApply = async (jobId) => {
    if (applied.includes(jobId)) return;
    setApplying(jobId);
    try {
      await api.post('/jobs/apply', { jobId }).catch(() => {});
      setApplied((prev) => [...prev, jobId]);
    } finally {
      setApplying(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Filtros */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <p className="text-sm font-bold text-slate-700 shrink-0">Filtrar por sector:</p>
        <div className="flex flex-wrap gap-2">
          {SECTORS.map((s) => (
            <button
              key={s.value}
              type="button"
              onClick={() => setSectorFilter(s.value)}
              className={`rounded-lg px-4 py-1.5 text-sm font-semibold transition ${
                sectorFilter === s.value
                  ? 'bg-brand text-white shadow-sm'
                  : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
        <span className="ml-auto text-xs font-semibold text-slate-500">{jobs.length} resultado{jobs.length !== 1 ? 's' : ''}</span>
      </div>

      {/* Cards */}
      {loading ? (
        <div className="grid gap-4 xl:grid-cols-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-52 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white py-20 text-center">
          <p className="text-5xl">💼</p>
          <p className="mt-4 text-lg font-bold text-ink">No hay empleos en este sector</p>
          <button onClick={() => setSectorFilter('')} className="mt-4 rounded-xl border border-brand/30 bg-brandLight px-6 py-2 text-sm font-bold text-brand hover:bg-brand hover:text-white transition">
            Ver todos
          </button>
        </div>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {jobs.map((job) => {
            const isApplied = applied.includes(job.id);
            const isExpanded = expandedJob === job.id;

            return (
              <article
                key={job.id}
                className="group panel p-6 transition-all hover:border-brand/30 hover:shadow-md"
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs uppercase tracking-widest text-slate-500 font-bold">{job.empresa}</p>
                    <h3 className="mt-1 text-xl font-bold text-ink leading-snug">{job.titulo}</h3>
                    <p className="mt-1 text-sm text-slate-600 font-medium">
                      📍 {job.ubicacion || 'Sin especificar'} · {MODALITY_LABELS[job.modalidad] || job.modalidad}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleApply(job.id)}
                    disabled={isApplied || applying === job.id}
                    className={`shrink-0 rounded-xl px-5 py-2.5 text-sm font-bold transition-all ${
                      isApplied
                        ? 'cursor-default bg-slate-100 text-slate-500'
                        : applying === job.id
                        ? 'cursor-wait bg-slate-100 text-slate-400'
                        : 'bg-brand text-white hover:bg-teal-800 shadow-sm'
                    }`}
                  >
                    {isApplied ? '✓ Aplicado' : applying === job.id ? 'Enviando...' : 'Aplicar'}
                  </button>
                </div>

                {/* Salario y contrato */}
                <div className="mt-5 flex flex-wrap gap-2">
                  <span className="rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700">
                    💰 {formatSalary(job.salarioMin)} – {formatSalary(job.salarioMax)}
                  </span>
                  <span className="rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600">
                    {CONTRACT_LABELS[job.tipoContrato] || job.tipoContrato}
                  </span>
                  <span className="rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600">
                    {job.sector}
                  </span>
                  {job.experienciaMin > 0 && (
                    <span className="rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600">
                      {job.experienciaMin}+ años exp.
                    </span>
                  )}
                </div>

                {/* Descripción colapsable */}
                <button
                  type="button"
                  onClick={() => setExpandedJob(isExpanded ? null : job.id)}
                  className="mt-5 text-xs font-bold text-brand hover:text-teal-800 transition flex items-center gap-1 uppercase tracking-wider"
                >
                  {isExpanded ? '▲ Ocultar descripción' : '▼ Ver descripción completa'}
                </button>
                {isExpanded && (
                  <p className="mt-3 text-sm text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100">{job.descripcion}</p>
                )}

                {/* Skills */}
                {job.skills?.length > 0 && (
                  <div className="mt-5 border-t border-slate-100 pt-4 flex flex-wrap gap-2">
                    {job.skills.map((skill) => (
                      <span
                        key={skill.id}
                        className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                          skill.requerido
                            ? 'bg-brandLight text-brand'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {skill.nombre} {skill.requerido ? '' : '(deseable)'}
                      </span>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default JobsPage;
