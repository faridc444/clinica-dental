// Formulario "Te llamamos": para quien prefiere que el consultorio lo contacte.
// Pide lo mínimo (nombre y teléfono). Sin correo ni fecha: la cita se coordina por teléfono.
import React, { useState, useMemo } from 'react';
import { Phone, CheckCircle, ArrowLeft, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { services } from '../data/services.js';
import { whatsappLink } from '../seo.js';

const MOTIVOS = [...services.map((s) => s.name), 'Dolor o molestia', 'Limpieza o chequeo', 'Otro / no estoy seguro'];
const HORARIOS = ['Cualquier hora', 'En la mañana', 'En la tarde'];

const AppointmentForm = () => {
  const [formData, setFormData] = useState({
    nombre: '', telefono: '', motivo: '', horario: HORARIOS[0],
  });
  const [status, setStatus] = useState('idle');
  const [errors, setErrors] = useState({});

  const restrictedTerms = useMemo(() => {
    const terms = import.meta.env.VITE_RESTRICTED_TERMS;
    return terms ? terms.split(',') : [];
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: null });
  };

  const validateForm = () => {
    const newErrors = {};
    const digitos = formData.telefono.replace(/\D/g, '');
    if (digitos.length < 9) newErrors.telefono = 'Escribe un número de al menos 9 dígitos.';
    if (restrictedTerms.some((term) => formData.nombre.toLowerCase().includes(term))) {
      newErrors.nombre = 'Contenido no permitido.';
    }
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formErrors = validateForm();
    if (Object.keys(formErrors).length > 0) return setErrors(formErrors);

    setStatus('loading');
    try {
      await fetch(import.meta.env.VITE_APPS_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        body: JSON.stringify({
          tipo: 'llamada',
          nombre: formData.nombre.trim(),
          telefono: formData.telefono.trim(),
          motivo: formData.motivo || 'No indicado',
          horario: formData.horario,
        }),
      });
      setStatus('success');
    } catch {
      setErrors({ general: 'No se pudo enviar. Inténtalo de nuevo o escríbenos por WhatsApp.' });
      setStatus('idle');
    }
  };

  if (status === 'success') {
    return (
      <div style={successContainerStyle}>
        <CheckCircle size={48} color="#22c55e" style={{ margin: '0 auto 15px' }} />
        <h2 style={{ color: '#166534', marginBottom: '10px', fontSize: '1.4rem' }}>¡Gracias, {formData.nombre.split(' ')[0]}!</h2>
        <p style={{ color: '#166534', marginBottom: '25px', fontSize: '1.1rem' }}>
          Te llamaremos al {formData.telefono} lo antes posible.
        </p>
        <Link to="/" style={successBtnStyle}><ArrowLeft size={18} /> Volver al inicio</Link>
      </div>
    );
  }

  return (
    <div id="reservar" style={containerStyle}>
      <h1 style={{ textAlign: 'center', color: '#0f172a', marginBottom: '10px', fontSize: '1.8rem' }}>¿Prefieres que te llamemos?</h1>
      <p style={{ textAlign: 'center', color: '#475569', marginBottom: '28px', fontSize: '1.1rem' }}>
        Déjanos tu nombre y teléfono. Te llamamos para resolver tus dudas y coordinar tu cita.
      </p>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
        <div>
          <label htmlFor="nombre" style={labelStyle}>Tu nombre</label>
          <input id="nombre" type="text" name="nombre" autoComplete="name" required value={formData.nombre} onChange={handleChange} style={errors.nombre ? inputErrorStyle : inputStyle} />
          {errors.nombre && <span style={errorTextStyle}>{errors.nombre}</span>}
        </div>

        <div>
          <label htmlFor="telefono" style={labelStyle}>Tu teléfono o celular</label>
          <input id="telefono" type="tel" name="telefono" inputMode="tel" autoComplete="tel" required value={formData.telefono} onChange={handleChange} style={errors.telefono ? inputErrorStyle : inputStyle} />
          {errors.telefono && <span style={errorTextStyle}>{errors.telefono}</span>}
        </div>

        <div>
          <label htmlFor="motivo" style={labelStyle}>¿Sobre qué quieres consultar? <span style={{ fontWeight: 400 }}>(opcional)</span></label>
          <select id="motivo" name="motivo" value={formData.motivo} onChange={handleChange} style={inputStyle}>
            <option value="">Elige una opción</option>
            {MOTIVOS.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>

        <div>
          <label htmlFor="horario" style={labelStyle}>¿Cuándo te llamamos?</label>
          <select id="horario" name="horario" value={formData.horario} onChange={handleChange} style={inputStyle}>
            {HORARIOS.map((h) => <option key={h} value={h}>{h}</option>)}
          </select>
        </div>

        {errors.general && <span style={errorTextStyle}>{errors.general}</span>}

        <button type="submit" disabled={status === 'loading'} style={buttonStyle}>
          {status === 'loading' ? 'Enviando...' : <><Phone size={20} /> Quiero que me llamen</>}
        </button>
      </form>

      <p style={{ textAlign: 'center', marginTop: '24px', color: '#475569', fontSize: '1rem' }}>
        ¿Prefieres escribir?{' '}
        <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" style={{ color: '#15803d', fontWeight: 700 }}>
          <MessageCircle size={16} style={{ verticalAlign: 'middle' }} /> Escríbenos por WhatsApp
        </a>
      </p>
    </div>
  );
};

const containerStyle = { padding: '40px', backgroundColor: 'white', borderRadius: '20px', boxShadow: '0 10px 25px rgba(0,0,0,0.05)', maxWidth: '560px', margin: '0 auto' };
const successContainerStyle = { textAlign: 'center', padding: '40px', backgroundColor: '#f0fdf4', borderRadius: '15px', border: '1px solid #bbf7d0', maxWidth: '560px', margin: '0 auto' };
const inputStyle = { padding: '14px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '1.1rem', width: '100%', outline: 'none', backgroundColor: 'white' };
const inputErrorStyle = { ...inputStyle, border: '1px solid #dc2626', backgroundColor: '#fef2f2' };
const errorTextStyle = { color: '#dc2626', fontSize: '0.9rem', marginTop: '6px', display: 'block' };
const labelStyle = { display: 'block', marginBottom: '6px', fontSize: '1rem', color: '#334155', fontWeight: '600' };
const buttonStyle = { backgroundColor: '#0ea5e9', color: 'white', padding: '16px', borderRadius: '12px', border: 'none', fontWeight: '700', fontSize: '1.1rem', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px' };
const successBtnStyle = { display: 'inline-flex', alignItems: 'center', gap: '8px', backgroundColor: '#22c55e', color: 'white', padding: '12px 24px', borderRadius: '10px', textDecoration: 'none', fontWeight: '600' };

export default AppointmentForm;
