import { useEffect, useState } from 'react';
import api from '../services/api';

const CATEGORY_CONFIG = {
  tecnica:    { label: 'Técnicas',    color: 'border-brand/30 bg-brandLight text-brand' },
  blanda:     { label: 'Blandas',     color: 'border-purple-200 bg-purple-50 text-purple-700' },
  digital:    { label: 'Digitales',   color: 'border-blue-200 bg-blue-50 text-blue-700' },
  seguridad:  { label: 'Seguridad',   color: 'border-red-200 bg-red-50 text-red-700' },
  renovables: { label: 'Renovables',  color: 'border-emerald-200 bg-emerald-50 text-emerald-700' },
  otro:       { label: 'Otro',        color: 'border-slate-200 bg-slate-50 text-slate-700' },
};

const Field = ({ label, name, value, onChange, type = 'text', children }) => (
  <div>
    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">{label}</label>
    {children || (
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-ink outline-none placeholder:text-slate-400 focus:border-brand focus:ring-1 focus:ring-brand transition"
      />
    )}
  </div>
);

const ProfilePage = () => {
  const [skills, setSkills] = useState([]);
  const [groupedSkills, setGroupedSkills] = useState({});
  const [form, setForm] = useState({
    nombre: '', profesionActual: '', sectorOrigen: 'petroleo', sectorDestino: 'renovables',
    experienciaAnios: 0, ubicacion: '', telefono: '', linkedinUrl: '',
    resumenIa: '', readinessScore: 0, disponibilidad: 'inmediata',
    modalidadPreferida: 'hibrido', salarioEsperado: '', fotoUrl: '', skillIds: [],
  });
  const [status, setStatus] = useState({ type: '', msg: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [profileRes, skillsRes] = await Promise.all([api.get('/users/profile'), api.get('/skills')]);
        const allSkills = skillsRes.data.skills || [];
        setSkills(allSkills);

        // Agrupar por categoría
        const grouped = {};
        allSkills.forEach((s) => {
          if (!grouped[s.categoria]) grouped[s.categoria] = [];
          grouped[s.categoria].push(s);
        });
        setGroupedSkills(grouped);

        const profile = profileRes.data.profile || {};
        setForm((cur) => ({
          ...cur,
          nombre: profileRes.data.user.nombre || '',
          profesionActual: profile.profesionActual || '',
          sectorOrigen: profile.sectorOrigen || 'petroleo',
          sectorDestino: profile.sectorDestino || 'renovables',
          experienciaAnios: profile.experienciaAnios || 0,
          ubicacion: profile.ubicacion || '',
          telefono: profile.telefono || '',
          linkedinUrl: profile.linkedinUrl || '',
          resumenIa: profile.resumenIa || '',
          readinessScore: profile.readinessScore || 0,
          disponibilidad: profile.disponibilidad || 'inmediata',
          modalidadPreferida: profile.modalidadPreferida || 'hibrido',
          salarioEsperado: profile.salarioEsperado || '',
          fotoUrl: profile.fotoUrl || '',
          skillIds: profileRes.data.skills?.map((s) => s.id) || [],
        }));
      } catch {
        setStatus({ type: 'error', msg: 'Error al cargar el perfil.' });
      }
    };
    load();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((cur) => ({ ...cur, [name]: value }));
  };

  const toggleSkill = (skillId) => {
    setForm((cur) => ({
      ...cur,
      skillIds: cur.skillIds.includes(skillId)
        ? cur.skillIds.filter((id) => id !== skillId)
        : [...cur.skillIds, skillId],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatus({ type: '', msg: '' });
    try {
      await api.put('/users/profile', {
        ...form,
        experienciaAnios: Number(form.experienciaAnios),
        readinessScore: Number(form.readinessScore),
        salarioEsperado: form.salarioEsperado ? Number(form.salarioEsperado) : null,
        skillIds: form.skillIds,
      });
      setStatus({ type: 'success', msg: '✓ Perfil actualizado correctamente' });
    } catch {
      setStatus({ type: 'error', msg: '✗ Error al guardar. Intenta de nuevo.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="panel p-8 sm:p-10">
        <h3 className="text-2xl font-bold text-ink">Perfil profesional</h3>
        <p className="mt-1 text-sm text-slate-600 font-medium">Completa tu información para recibir mejores recomendaciones.</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          {/* Sección: Info básica */}
          <section>
            <p className="mb-4 text-xs font-bold uppercase tracking-widest text-brand border-b border-slate-200 pb-2">Información personal</p>
            <div className="grid gap-4 lg:grid-cols-2">
              <Field label="Nombre completo" name="nombre" value={form.nombre} onChange={handleChange} />
              <Field label="Profesión actual" name="profesionActual" value={form.profesionActual} onChange={handleChange} />
              <Field label="Ubicación" name="ubicacion" value={form.ubicacion} onChange={handleChange} />
              <Field label="Teléfono" name="telefono" value={form.telefono} onChange={handleChange} />
              <Field label="LinkedIn URL" name="linkedinUrl" value={form.linkedinUrl} onChange={handleChange} />
              <Field label="Foto URL" name="fotoUrl" value={form.fotoUrl} onChange={handleChange} />
            </div>
          </section>

          {/* Sección: Perfil laboral */}
          <section>
            <p className="mb-4 text-xs font-bold uppercase tracking-widest text-brand border-b border-slate-200 pb-2">Perfil laboral</p>
            <div className="grid gap-5 lg:grid-cols-2">
              <Field label="Sector origen">
                <select name="sectorOrigen" value={form.sectorOrigen} onChange={handleChange} className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-ink outline-none focus:border-brand focus:ring-1 focus:ring-brand transition">
                  <option value="petroleo">Petróleo & Gas</option>
                  <option value="construccion">Construcción</option>
                  <option value="manufactura">Manufactura</option>
                  <option value="servicios">Servicios</option>
                  <option value="otro">Otro</option>
                </select>
              </Field>
              <Field label="Sector destino">
                <select name="sectorDestino" value={form.sectorDestino} onChange={handleChange} className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-ink outline-none focus:border-brand focus:ring-1 focus:ring-brand transition">
                  <option value="renovables">⚡ Renovables</option>
                  <option value="turismo">🌿 Turismo</option>
                  <option value="digital">💻 Digital</option>
                  <option value="construccion">🏗️ Construcción</option>
                </select>
              </Field>
              <Field label="Años de experiencia">
                <input type="number" name="experienciaAnios" value={form.experienciaAnios} onChange={handleChange} min="0" max="50" className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-ink outline-none focus:border-brand focus:ring-1 focus:ring-brand transition" />
              </Field>
              <Field label="Salario esperado (COP)">
                <input type="number" name="salarioEsperado" value={form.salarioEsperado} onChange={handleChange} placeholder="2500000" className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-ink outline-none placeholder:text-slate-400 focus:border-brand focus:ring-1 focus:ring-brand transition" />
              </Field>
              <Field label="Disponibilidad">
                <select name="disponibilidad" value={form.disponibilidad} onChange={handleChange} className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-ink outline-none focus:border-brand focus:ring-1 focus:ring-brand transition">
                  <option value="inmediata">Inmediata</option>
                  <option value="un_mes">En 1 mes</option>
                  <option value="tres_meses">En 3 meses</option>
                  <option value="no_disponible">No disponible</option>
                </select>
              </Field>
              <Field label="Modalidad preferida">
                <select name="modalidadPreferida" value={form.modalidadPreferida} onChange={handleChange} className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-ink outline-none focus:border-brand focus:ring-1 focus:ring-brand transition">
                  <option value="presencial">Presencial</option>
                  <option value="remoto">Remoto</option>
                  <option value="hibrido">Híbrido</option>
                </select>
              </Field>
            </div>
          </section>

          {/* Resumen IA */}
          <section>
            <Field label="Resumen / Presentación personal">
              <textarea
                name="resumenIa"
                value={form.resumenIa}
                onChange={handleChange}
                rows={4}
                placeholder="Cuéntanos sobre ti, tu experiencia y lo que buscas..."
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-ink outline-none placeholder:text-slate-400 focus:border-brand focus:ring-1 focus:ring-brand transition resize-none"
              />
            </Field>
          </section>

          {/* Habilidades agrupadas */}
          <section>
            <p className="mb-2 text-xs font-bold uppercase tracking-widest text-brand border-b border-slate-200 pb-2">Habilidades</p>
            <p className="mb-5 text-sm text-slate-600 font-medium">Selecciona las que ya dominas ({form.skillIds.length} seleccionadas)</p>
            <div className="space-y-6">
              {Object.entries(groupedSkills).map(([cat, catSkills]) => {
                const config = CATEGORY_CONFIG[cat] || CATEGORY_CONFIG.otro;
                return (
                  <div key={cat}>
                    <p className={`mb-3 inline-flex rounded-lg border px-3 py-1 text-xs font-bold ${config.color}`}>
                      {config.label}
                    </p>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {catSkills.map((skill) => {
                        const selected = form.skillIds.includes(skill.id);
                        return (
                           <button
                             key={skill.id}
                             type="button"
                             onClick={() => toggleSkill(skill.id)}
                             className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm font-semibold transition-all ${
                               selected
                                 ? 'border-brand bg-brandLight/50 text-brand shadow-sm'
                                 : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-slate-100'
                             }`}
                           >
                             <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] border text-xs transition ${
                               selected ? 'border-brand bg-brand text-white' : 'border-slate-300 bg-white'
                             }`}>
                               {selected ? '✓' : ''}
                             </span>
                             <span className="truncate">{skill.nombre}</span>
                           </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Footer con status y botón */}
          <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-5 mt-8">
            <div className="w-full text-center sm:text-left">
              {status.msg && (
                <p className={`text-sm font-bold ${status.type === 'success' ? 'text-brand' : 'text-red-600'}`}>
                  {status.msg}
                </p>
              )}
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full sm:w-auto rounded-xl bg-brand px-8 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-teal-800 disabled:cursor-wait disabled:opacity-60"
            >
              {saving ? 'Guardando...' : 'Guardar perfil'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;
