import React, { useState, useEffect } from 'react';
import './App.css';

const WeeklySchedule = ({ matriculas, matriculasPendientes, previewHorario }) => {
    const dias = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    const horas = Array.from({ length: 15 }, (_, i) => i + 8); // 8:00 to 22:00

    const getEvent = (dia, hora) => {
        // Check preview
        if (previewHorario && previewHorario.dia_semana === dia) {
            const start = parseInt(previewHorario.hora_inicio.split(':')[0]);
            const end = parseInt(previewHorario.hora_fin.split(':')[0]);
            if (hora >= start && hora < end) {
                return { type: 'preview', ...previewHorario };
            }
        }
        
        // Check pending
        const pendiente = matriculasPendientes.find(m => 
            m.horario.dia_semana === dia && 
            hora >= parseInt(m.horario.hora_inicio.split(':')[0]) && 
            hora < parseInt(m.horario.hora_fin.split(':')[0])
        );
        if (pendiente) return { type: 'pending', ...pendiente.horario, curso: pendiente.curso.nombre };

        // Check existing matriculas
        const matricula = matriculas.find(m => 
            m.dia_semana === dia && 
            hora >= parseInt(m.hora_inicio.split(':')[0]) && 
            hora < parseInt(m.hora_fin.split(':')[0])
        );
        if (matricula) return { type: 'enrolled', ...matricula };
        
        return null;
    };

    return (
        <div className="weekly-schedule">
            <h3>Horario Semanal</h3>
            <div className="schedule-grid">
                <div className="header-cell">Hora</div>
                {dias.map(d => <div key={d} className="header-cell">{d}</div>)}
                
                {horas.map(h => (
                    <React.Fragment key={h}>
                        <div className="time-cell">{h}:00</div>
                        {dias.map(d => {
                            const event = getEvent(d, h);
                            return (
                                <div key={`${d}-${h}`} className={`schedule-cell ${event ? event.type : ''}`}>
                                    {event && (
                                        <div className="event-info">
                                            <span className="event-course">{event.curso || 'Selección'}</span>
                                            <span className="event-room">{event.aula}</span>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </React.Fragment>
                ))}
            </div>
        </div>
    );
};

const ProfesorItem = ({ profesor, selectedHorarioId, onSelectHorario, onAgregar }) => {
    const [horarios, setHorarios] = useState([]);

    useEffect(() => {
        const fetchHorarios = async () => {
            try {
                const response = await fetch(`http://localhost:5000/horarios/${profesor.id}`);
                if (response.ok) {
                    const data = await response.json();
                    setHorarios(data);
                }
            } catch (error) {
                console.error('Error fetching horarios:', error);
            }
        };
        fetchHorarios();
    }, [profesor.id]);

    return (
        <div className="curso-card">
            <h4>{profesor.nombre}</h4>
            <div className="horarios-list">
                <h5>Horarios Disponibles:</h5>
                {horarios.length > 0 ? (
                    <div className="horarios-options">
                        {horarios.map(h => (
                            <div key={h.id} className={`horario-option ${selectedHorarioId === h.id ? 'selected' : ''}`}
                                 onClick={() => onSelectHorario(h)}>
                                <input 
                                    type="radio" 
                                    name={`profesor-${profesor.id}`} 
                                    checked={selectedHorarioId === h.id}
                                    onChange={() => onSelectHorario(h)}
                                />
                                <span>{h.dia_semana} {h.hora_inicio} - {h.hora_fin} ({h.aula})</span>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="no-horarios">Sin horarios asignados</p>
                )}
            </div>
            <button 
                onClick={() => onAgregar(profesor.id)}
                disabled={selectedHorarioId === null || !horarios.find(h => h.id === selectedHorarioId)}
                className={selectedHorarioId === null || !horarios.find(h => h.id === selectedHorarioId) ? 'disabled-btn' : ''}
            >
                Agregar al Horario
            </button>
        </div>
    );
};

const MatriculaSystem = ({ estudianteActual }) => {
    const [cursos, setCursos] = useState([]);
    const [profesores, setProfesores] = useState([]);
    const [cursoSeleccionado, setCursoSeleccionado] = useState(null);
    const [matriculas, setMatriculas] = useState([]);
    const [matriculasPendientes, setMatriculasPendientes] = useState([]);
    const [previewHorario, setPreviewHorario] = useState(null);
    const [mensaje, setMensaje] = useState('');

    useEffect(() => {
        fetchCursos();
        fetchMatriculas();
    }, []);

    const fetchCursos = async () => {
        try {
            const response = await fetch('http://localhost:5000/cursos');
            if (response.ok) {
                const data = await response.json();
                setCursos(data);
            }
        } catch (error) {
            console.error('Error fetching cursos:', error);
        }
    };

    const fetchMatriculas = async () => {
        try {
            const response = await fetch(`http://localhost:5000/matriculas/${estudianteActual.id}`);
            if (response.ok) {
                const data = await response.json();
                setMatriculas(data);
            }
        } catch (error) {
            console.error('Error fetching matriculas:', error);
        }
    };

    const fetchProfesores = async (cursoId) => {
        try {
            const response = await fetch(`http://localhost:5000/profesores/${cursoId}`);
            if (response.ok) {
                const data = await response.json();
                setProfesores(data);
                setCursoSeleccionado(cursos.find(c => c.id === cursoId));
                setPreviewHorario(null); 
            }
        } catch (error) {
            console.error('Error fetching profesores:', error);
        }
    };

    const handleSelectHorario = (horario) => {
        setPreviewHorario(horario);
    };

    const agregarAlHorario = (profesorId) => {
        if (!cursoSeleccionado || !previewHorario) return;

        // Check conflicts
        const conflict = [...matriculas, ...matriculasPendientes.map(p => p.horario)].find(m => 
            m.dia_semana === previewHorario.dia_semana &&
            ((previewHorario.hora_inicio >= m.hora_inicio && previewHorario.hora_inicio < m.hora_fin) ||
             (previewHorario.hora_fin > m.hora_inicio && previewHorario.hora_fin <= m.hora_fin))
        );

        if (conflict) {
            setMensaje('Conflicto de horario detectado');
            return;
        }

        const nuevaMatricula = {
            curso_id: cursoSeleccionado.id,
            profesor_id: profesorId,
            horario_id: previewHorario.id,
            curso: cursoSeleccionado,
            horario: previewHorario
        };

        setMatriculasPendientes([...matriculasPendientes, nuevaMatricula]);
        setMensaje(`Agregado: ${cursoSeleccionado.nombre}`);
        setCursoSeleccionado(null);
        setProfesores([]);
        setPreviewHorario(null);
    };

    const confirmarMatricula = async () => {
        if (matriculasPendientes.length === 0) return;

        try {
            const response = await fetch('http://localhost:5000/matricular_batch', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    estudiante_id: estudianteActual.id,
                    matriculas: matriculasPendientes.map(m => ({
                        curso_id: m.curso_id,
                        profesor_id: m.profesor_id,
                        horario_id: m.horario_id
                    }))
                }),
            });
            
            if (response.ok) {
                setMensaje('Matrícula registrada exitosamente');
                setMatriculasPendientes([]);
                fetchMatriculas();
                // Redirect/Open PDF
                window.open(`http://localhost:5000/reporte_matricula/${estudianteActual.id}`, '_blank');
            } else {
                const data = await response.json();
                setMensaje(`Error: ${data.error}`);
            }
        } catch (error) {
            setMensaje('Error al registrar la matrícula');
        }
    };

    return (
        <div className="matricula-container">
            <h2>Sistema de Matrícula</h2>
            <div className="info-estudiante">
                <p><strong>Estudiante:</strong> {estudianteActual.nombre} {estudianteActual.apellido}</p>
                <p><strong>Carrera:</strong> {estudianteActual.carrera}</p>
            </div>

            {mensaje && <div className={mensaje.includes('Error') || mensaje.includes('Conflicto') ? 'error-message' : 'success-message'}>{mensaje}</div>}

            {!cursoSeleccionado ? (
                <div className="cursos-section">
                    <h3>Cursos Disponibles</h3>
                    <div className="cursos-list">
                        {cursos.filter(c => !matriculas.some(m => m.curso === c.nombre) && !matriculasPendientes.some(p => p.curso.id === c.id))
                              .map(curso => (
                            <div key={curso.id} className="curso-card">
                                <h4>{curso.nombre}</h4>
                                <p>Créditos: {curso.creditos}</p>
                                <button onClick={() => fetchProfesores(curso.id)}>Ver Profesores</button>
                            </div>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="profesores-section">
                    <button onClick={() => {
                        setCursoSeleccionado(null);
                        setProfesores([]);
                        setPreviewHorario(null);
                    }} className="back-btn">← Volver a Cursos</button>
                    <h3>Profesores para {cursoSeleccionado.nombre}</h3>
                    <div className="cursos-list">
                        {profesores.map(prof => (
                            <ProfesorItem 
                                key={prof.id} 
                                profesor={prof} 
                                selectedHorarioId={previewHorario?.id}
                                onSelectHorario={handleSelectHorario}
                                onAgregar={agregarAlHorario}
                            />
                        ))}
                    </div>
                </div>
            )}

            {matriculasPendientes.length > 0 && (
                <div className="pendientes-section">
                    <h3>Cursos Seleccionados ({matriculasPendientes.length})</h3>
                    <button className="confirmar-btn" onClick={confirmarMatricula}>
                        Registrar Matrícula y Descargar PDF
                    </button>
                    <ul>
                        {matriculasPendientes.map((m, idx) => (
                            <li key={idx}>
                                {m.curso.nombre} - {m.horario.dia_semana} {m.horario.hora_inicio} ({m.horario.aula})
                                <button onClick={() => setMatriculasPendientes(matriculasPendientes.filter((_, i) => i !== idx))} className="remove-btn">X</button>
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            <WeeklySchedule matriculas={matriculas} matriculasPendientes={matriculasPendientes} previewHorario={previewHorario} />
        </div>
    );
};

export default MatriculaSystem;
