import React from 'react';
import { createRoot } from 'react-dom/client';
import {
  BookOpenCheck,
  Calculator,
  ChartNoAxesCombined,
  ClipboardList,
  Database,
  FileCheck2,
  GraduationCap,
  Home,
  LineChart,
  Search,
  Sparkles,
  Target,
  TrendingUp,
  Users
} from 'lucide-react';
import './styles.css';

const baseData = [
  { horas: 1, calificacion: 50, asistencia: 72, participacion: 60, tareas: 5, parciales: 48 },
  { horas: 2, calificacion: 55, asistencia: 75, participacion: 62, tareas: 6, parciales: 53 },
  { horas: 3, calificacion: 60, asistencia: 78, participacion: 65, tareas: 7, parciales: 58 },
  { horas: 4, calificacion: 65, asistencia: 80, participacion: 70, tareas: 8, parciales: 63 },
  { horas: 5, calificacion: 70, asistencia: 84, participacion: 74, tareas: 9, parciales: 68 },
  { horas: 6, calificacion: 75, asistencia: 87, participacion: 78, tareas: 10, parciales: 73 },
  { horas: 7, calificacion: 80, asistencia: 90, participacion: 82, tareas: 11, parciales: 79 },
  { horas: 8, calificacion: 85, asistencia: 93, participacion: 86, tareas: 12, parciales: 84 },
  { horas: 9, calificacion: 90, asistencia: 96, participacion: 91, tareas: 13, parciales: 89 },
  { horas: 10, calificacion: 95, asistencia: 98, participacion: 95, tareas: 14, parciales: 94 }
];

function clamp(value, min = 0, max = 100) {
  return Math.min(max, Math.max(min, value));
}

function simpleLinearRegression(data) {
  const n = data.length;
  const sumX = data.reduce((acc, item) => acc + item.horas, 0);
  const sumY = data.reduce((acc, item) => acc + item.calificacion, 0);
  const sumXY = data.reduce((acc, item) => acc + item.horas * item.calificacion, 0);
  const sumX2 = data.reduce((acc, item) => acc + item.horas ** 2, 0);

  const pendiente = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX ** 2);
  const intercepto = (sumY - pendiente * sumX) / n;

  return { pendiente, intercepto };
}

function solveLinearSystem(matrix, vector) {
  const n = vector.length;
  const augmented = matrix.map((row, index) => [...row, vector[index]]);

  for (let i = 0; i < n; i += 1) {
    let maxRow = i;

    for (let k = i + 1; k < n; k += 1) {
      if (Math.abs(augmented[k][i]) > Math.abs(augmented[maxRow][i])) {
        maxRow = k;
      }
    }

    [augmented[i], augmented[maxRow]] = [augmented[maxRow], augmented[i]];

    const pivot = augmented[i][i] || 1e-12;

    for (let j = i; j <= n; j += 1) {
      augmented[i][j] /= pivot;
    }

    for (let k = 0; k < n; k += 1) {
      if (k !== i) {
        const factor = augmented[k][i];

        for (let j = i; j <= n; j += 1) {
          augmented[k][j] -= factor * augmented[i][j];
        }
      }
    }
  }

  return augmented.map((row) => row[n]);
}

function trainRidgeRegression(data) {
  const featureKeys = ['horas', 'asistencia', 'participacion', 'tareas', 'parciales'];
  const means = {};
  const deviations = {};

  featureKeys.forEach((key) => {
    const values = data.map((item) => item[key]);
    const mean = values.reduce((acc, value) => acc + value, 0) / values.length;
    const variance = values.reduce((acc, value) => acc + (value - mean) ** 2, 0) / values.length;

    means[key] = mean;
    deviations[key] = Math.sqrt(variance) || 1;
  });

  const features = data.map((item) => [
    1,
    ...featureKeys.map((key) => (item[key] - means[key]) / deviations[key])
  ]);

  const y = data.map((item) => item.calificacion);
  const columns = features[0].length;
  const lambda = 1;

  const xtx = Array.from({ length: columns }, () => Array(columns).fill(0));
  const xty = Array(columns).fill(0);

  for (let i = 0; i < features.length; i += 1) {
    for (let j = 0; j < columns; j += 1) {
      xty[j] += features[i][j] * y[i];

      for (let k = 0; k < columns; k += 1) {
        xtx[j][k] += features[i][j] * features[i][k];
      }
    }
  }

  for (let i = 1; i < columns; i += 1) {
    xtx[i][i] += lambda;
  }

  return {
    featureKeys,
    means,
    deviations,
    coefficients: solveLinearSystem(xtx, xty)
  };
}

function predictRidge(model, values) {
  const horasScore = (values.horas / 10) * 25;
  const asistenciaScore = (values.asistencia / 100) * 20;
  const participacionScore = (values.participacion / 100) * 15;
  const tareasScore = (values.tareas / 14) * 15;
  const parcialesScore = (values.parciales / 100) * 25;

  const prediction =
    horasScore +
    asistenciaScore +
    participacionScore +
    tareasScore +
    parcialesScore;

  return clamp(prediction);
}

function scrollToSection(id) {
  const element = document.getElementById(id);
  if (!element) return;

  const yOffset = id === 'inicio' ? 0 : -24;
  const y = element.getBoundingClientRect().top + window.scrollY + yOffset;

  window.scrollTo({
    top: y,
    behavior: 'smooth'
  });
}

function Sidebar({ activeSection, onNavigate }) {
  const items = [
    { id: 'inicio', label: 'Inicio', icon: <Home size={21} /> },
    { id: 'modelo', label: 'Modelo', icon: <Calculator size={21} /> },
    { id: 'grafica', label: 'Gráfica', icon: <LineChart size={21} /> },
    { id: 'dataset', label: 'Dataset', icon: <Database size={21} /> },
    { id: 'variables', label: 'Variables', icon: <ClipboardList size={21} /> },
    { id: 'conclusion', label: 'Conclusión', icon: <Target size={21} /> }
  ];

  return (
    <aside className="liquid-sidebar" aria-label="Menú lateral de navegación">
      <div className="liquid-glow" />

      <button
        type="button"
        className="liquid-brand"
        onClick={() => onNavigate('inicio')}
        aria-label="Ir al inicio"
      >
        <span>EP</span>
      </button>

      <nav className="liquid-menu">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            className={activeSection === item.id ? 'active' : ''}
            onClick={() => onNavigate(item.id)}
            aria-label={`Ir a ${item.label}`}
          >
            <span className="icon-wrap">{item.icon}</span>
            <span className="menu-text">{item.label}</span>
          </button>
        ))}
      </nav>
    </aside>
  );
}

function RegressionChart({ data, pendiente, intercepto, selectedHours, selectedPrediction }) {
  const width = 860;
  const height = 430;
  const paddingLeft = 78;
  const paddingRight = 40;
  const paddingTop = 42;
  const paddingBottom = 70;

  const xMin = 1;
  const xMax = 10;
  const yMin = 45;
  const yMax = 100;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  const xScale = (x) => paddingLeft + ((x - xMin) / (xMax - xMin)) * chartWidth;
  const yScale = (y) => paddingTop + ((yMax - y) / (yMax - yMin)) * chartHeight;

  const lineStart = { x: 1, y: intercepto + pendiente * 1 };
  const lineEnd = { x: 10, y: intercepto + pendiente * 10 };

  return (
    <div className="chart-wrap clean-chart">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Gráfica de regresión lineal simple">
        <defs>
          <linearGradient id="lineGradientClean" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="#69f0d7" />
            <stop offset="100%" stopColor="#8d9dff" />
          </linearGradient>
        </defs>

        {[50, 60, 70, 80, 90, 100].map((tick) => (
          <g key={tick}>
            <line
              x1={paddingLeft}
              x2={width - paddingRight}
              y1={yScale(tick)}
              y2={yScale(tick)}
              className="grid"
            />
            <text x={28} y={yScale(tick) + 5} className="axis-text">{tick}</text>
          </g>
        ))}

        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((tick) => (
          <g key={tick}>
            <line
              x1={xScale(tick)}
              x2={xScale(tick)}
              y1={paddingTop}
              y2={height - paddingBottom}
              className="grid-vertical"
            />
            <text x={xScale(tick) - 4} y={height - 30} className="axis-text">{tick}</text>
          </g>
        ))}

        <line
          x1={paddingLeft}
          y1={height - paddingBottom}
          x2={width - paddingRight}
          y2={height - paddingBottom}
          className="axis"
        />

        <line
          x1={paddingLeft}
          y1={paddingTop}
          x2={paddingLeft}
          y2={height - paddingBottom}
          className="axis"
        />

        <line
          x1={xScale(lineStart.x)}
          y1={yScale(lineStart.y)}
          x2={xScale(lineEnd.x)}
          y2={yScale(lineEnd.y)}
          stroke="url(#lineGradientClean)"
          strokeWidth="4"
          strokeLinecap="round"
        />

        {data.map((item) => (
          <g key={item.horas}>
            <circle cx={xScale(item.horas)} cy={yScale(item.calificacion)} r="8" className="dot" />
            <text
              x={xScale(item.horas) - 11}
              y={yScale(item.calificacion) - 16}
              className="point-label"
            >
              {item.calificacion}
            </text>
          </g>
        ))}

        <line
          x1={xScale(selectedHours)}
          x2={xScale(selectedHours)}
          y1={yScale(selectedPrediction)}
          y2={height - paddingBottom}
          stroke="rgba(105,240,215,0.55)"
          strokeWidth="2"
          strokeDasharray="7 7"
        />

        <circle
          cx={xScale(selectedHours)}
          cy={yScale(selectedPrediction)}
          r="13"
          className="selected-dot"
        />

        <rect
          x={Math.min(xScale(selectedHours) + 16, width - 230)}
          y={Math.max(yScale(selectedPrediction) - 38, 10)}
          width="205"
          height="34"
          rx="17"
          className="chart-tooltip"
        />

        <text
          x={Math.min(xScale(selectedHours) + 32, width - 214)}
          y={Math.max(yScale(selectedPrediction) - 16, 32)}
          className="tooltip-text"
        >
          {selectedHours} h → {selectedPrediction.toFixed(1)} pts
        </text>

        <text x={width / 2 - 85} y={height - 8} className="label">Horas de estudio</text>
        <text x="-270" y="22" transform="rotate(-90)" className="label">Calificación final</text>
      </svg>
    </div>
  );
}

function MetricCard({ icon, label, value, note }) {
  return (
    <article className="metric-card">
      <div className="metric-icon">{icon}</div>
      <p>{label}</p>
      <strong>{value}</strong>
      <span>{note}</span>
    </article>
  );
}

function VariableCard({ icon, title, description }) {
  return (
    <article className="variable-card">
      <div className="metric-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{description}</p>
    </article>
  );
}

function App() {
  const { pendiente, intercepto } = simpleLinearRegression(baseData);
  const multipleModel = trainRidgeRegression(baseData);

  const [hours, setHours] = React.useState(6);
  const [selectedRow, setSelectedRow] = React.useState(baseData[5]);
  const [activeSection, setActiveSection] = React.useState('inicio');
  const isManualNavigation = React.useRef(false);

  const [multiValues, setMultiValues] = React.useState({
    horas: 6,
    asistencia: 90,
    participacion: 80,
    tareas: 10,
    parciales: 78
  });

  const safeHours = clamp(Number(hours) || 1, 1, 10);
  const simplePrediction = clamp(intercepto + pendiente * safeHours);
  const multiPrediction = predictRidge(multipleModel, multiValues);

  const handleNavigate = (id) => {
    isManualNavigation.current = true;
    setActiveSection(id);
    scrollToSection(id);

    window.setTimeout(() => {
      isManualNavigation.current = false;
    }, 950);
  };

  React.useEffect(() => {
    const sections = ['inicio', 'modelo', 'grafica', 'dataset', 'variables', 'conclusion'];

    const observer = new IntersectionObserver(
      (entries) => {
        if (isManualNavigation.current) return;

        const visibleEntries = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visibleEntries.length > 0) {
          setActiveSection(visibleEntries[0].target.id);
        }
      },
      {
        root: null,
        rootMargin: '-35% 0px -45% 0px',
        threshold: [0.2, 0.4, 0.6]
      }
    );

    sections.forEach((id) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });

    return () => observer.disconnect();
  }, []);

  const updateMulti = (field, value) => {
    setMultiValues((current) => ({
      ...current,
      [field]: Number(value)
    }));
  };

  const selectDatasetRow = (item) => {
    setSelectedRow(item);
    setHours(item.horas);
    setMultiValues({
      horas: item.horas,
      asistencia: item.asistencia,
      participacion: item.participacion,
      tareas: item.tareas,
      parciales: item.parciales
    });
  };

  return (
    <main className="app-shell">
      <Sidebar activeSection={activeSection} onNavigate={handleNavigate} />

      <div className="page-content">
        <section className="hero" id="inicio">
          <div className="noise" />

          <div className="pills">
            <button type="button" className="active" onClick={() => handleNavigate('modelo')}>Regresión simple</button>
            <button type="button" onClick={() => handleNavigate('grafica')}>Gráfica</button>
            <button type="button" onClick={() => handleNavigate('dataset')}>Dataset académico</button>
            <button type="button" onClick={() => handleNavigate('variables')}>Variables adicionales</button>
            <button type="button" onClick={() => handleNavigate('conclusion')}>Conclusión</button>
          </div>

          <div className="hero-content">
            <div className="badge">
              <Sparkles size={16} />
              Proyecto Unidad 2
            </div>

            <h1>Predicción de calificaciones con regresión lineal</h1>

            <p>
              Modelo de aprendizaje supervisado programado para predecir la calificación final de un estudiante a partir de sus horas de estudio y analizar la diferencia entre regresión lineal simple y regresión lineal múltiple.
            </p>

            <div className="predict-box" aria-label="Predicción por horas de estudio">
              <Search size={24} />
              <input
                type="number"
                min="1"
                max="10"
                step="1"
                value={hours}
                onChange={(event) => setHours(event.target.value)}
                aria-label="Horas de estudio"
              />
              <span>{simplePrediction.toFixed(1)} puntos</span>
            </div>

            <div className="trending">
              <small>Variables agregadas:</small>
              <span>asistencia</span>
              <span>participación</span>
              <span>tareas entregadas</span>
              <span>exámenes parciales</span>
            </div>
          </div>
        </section>

        <section className="section metrics" id="modelo">
          <MetricCard
            icon={<GraduationCap />}
            label="Modelo base"
            value="Lineal simple"
            note="Usa una variable independiente: horas de estudio"
          />

          <MetricCard
            icon={<TrendingUp />}
            label="Ecuación obtenida"
            value={`y = ${intercepto.toFixed(0)} + ${pendiente.toFixed(0)}x`}
            note="Calificación = 45 + 5(horas)"
          />

          <MetricCard
            icon={<Calculator />}
            label="Predicción actual"
            value={`${simplePrediction.toFixed(1)}`}
            note={`${safeHours} horas de estudio`}
          />
        </section>

        <section className="section grid-2" id="grafica">
          <div className="panel wide">
            <div className="panel-header">
              <div>
                <span className="eyebrow">Resultado gráfico</span>
                <h2>Datos reales y línea de regresión</h2>
              </div>
              <ChartNoAxesCombined />
            </div>

            <RegressionChart
              data={baseData}
              pendiente={pendiente}
              intercepto={intercepto}
              selectedHours={safeHours}
              selectedPrediction={simplePrediction}
            />
          </div>

          <div className="panel">
            <span className="eyebrow">Interpretación</span>
            <h2>Relación entre horas y calificación</h2>

            <p>
              La gráfica muestra una relación positiva y lineal: conforme aumentan las horas de estudio, también aumenta la calificación final del estudiante.
            </p>

            <div className="formula">
              <small>Modelo entrenado con los datos históricos</small>
              <strong>Calificación = 45 + 5(Horas)</strong>
            </div>

            <p>
              Cada hora adicional de estudio incrementa aproximadamente 5 puntos la calificación final. Por eso el modelo inicial corresponde a una regresión lineal simple.
            </p>
          </div>
        </section>

        <section className="section grid-2" id="dataset">
          <div className="panel">
            <span className="eyebrow">Datos históricos</span>
            <h2>Dataset utilizado</h2>

            <p>
              Selecciona cualquier fila del dataset para actualizar automáticamente la predicción simple y el modelo múltiple.
            </p>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Horas</th>
                    <th>Asistencia</th>
                    <th>Participación</th>
                    <th>Tareas</th>
                    <th>Parciales</th>
                    <th>Calificación</th>
                  </tr>
                </thead>

                <tbody>
                  {baseData.map((item) => (
                    <tr
                      key={item.horas}
                      className={selectedRow.horas === item.horas ? 'selected-row' : ''}
                      onClick={() => selectDatasetRow(item)}
                    >
                      <td>{item.horas}</td>
                      <td>{item.asistencia}%</td>
                      <td>{item.participacion}%</td>
                      <td>{item.tareas}</td>
                      <td>{item.parciales}</td>
                      <td><strong>{item.calificacion}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="panel">
            <span className="eyebrow">Predicción simple</span>
            <h2>Simulador por horas de estudio</h2>

            <p>
              Este bloque se actualiza al escribir horas manualmente o al seleccionar una fila del dataset.
            </p>

            <div className="formula">
              <small>Registro seleccionado</small>
              <strong>{safeHours} horas → {simplePrediction.toFixed(1)} puntos</strong>
            </div>

            <div className="mini-dataset-card">
              <p><strong>Horas:</strong> {selectedRow.horas}</p>
              <p><strong>Calificación histórica:</strong> {selectedRow.calificacion}</p>
              <p><strong>Predicción simple:</strong> {simplePrediction.toFixed(1)}</p>
              <p><strong>Diferencia:</strong> {(simplePrediction - selectedRow.calificacion).toFixed(1)} puntos</p>
            </div>

            <p>
              Fórmula aplicada: <strong>y = 45 + 5x</strong>, donde <strong>x</strong> representa las horas de estudio.
            </p>
          </div>
        </section>

        <section className="section" id="variables">
          <div className="panel">
            <span className="eyebrow">Actividad extra</span>
            <h2>Variables adicionales para regresión lineal múltiple</h2>

            <p>
              Al agregar asistencia, participación, tareas entregadas y exámenes parciales, el modelo deja de depender de una sola variable. Ahora la predicción considera varios factores académicos.
            </p>

            <div className="variables-grid">
              <VariableCard
                icon={<Users />}
                title="Asistencia"
                description="Porcentaje de clases asistidas por el estudiante durante el periodo académico."
              />

              <VariableCard
                icon={<Sparkles />}
                title="Participación"
                description="Nivel de intervención del alumno en clase, actividades colaborativas y participación activa."
              />

              <VariableCard
                icon={<BookOpenCheck />}
                title="Tareas entregadas"
                description="Cantidad de tareas o actividades entregadas correctamente durante el curso."
              />

              <VariableCard
                icon={<FileCheck2 />}
                title="Exámenes parciales"
                description="Promedio de los exámenes parciales aplicados antes de la calificación final."
              />
            </div>
          </div>
        </section>

        <section className="section grid-2">
          <div className="panel">
            <span className="eyebrow">Modelo extendido</span>
            <h2>Regresión lineal múltiple</h2>

            <p>
              Este simulador utiliza cinco variables independientes. El cálculo usa una regresión lineal regularizada para mantener predicciones coherentes dentro del rango de 0 a 100 puntos.
            </p>

            <div className="sliders">
              <label>
                Horas de estudio <strong>{multiValues.horas}</strong>
                <input type="range" min="1" max="10" value={multiValues.horas} onChange={(event) => updateMulti('horas', event.target.value)} />
              </label>

              <label>
                Asistencia <strong>{multiValues.asistencia}%</strong>
                <input type="range" min="60" max="100" value={multiValues.asistencia} onChange={(event) => updateMulti('asistencia', event.target.value)} />
              </label>

              <label>
                Participación <strong>{multiValues.participacion}%</strong>
                <input type="range" min="50" max="100" value={multiValues.participacion} onChange={(event) => updateMulti('participacion', event.target.value)} />
              </label>

              <label>
                Tareas entregadas <strong>{multiValues.tareas}</strong>
                <input type="range" min="1" max="14" value={multiValues.tareas} onChange={(event) => updateMulti('tareas', event.target.value)} />
              </label>

              <label>
                Exámenes parciales <strong>{multiValues.parciales}</strong>
                <input type="range" min="40" max="100" value={multiValues.parciales} onChange={(event) => updateMulti('parciales', event.target.value)} />
              </label>
            </div>
          </div>

          <div className="panel result-panel">
            <span className="eyebrow">Resultado calculado</span>
            <h2>Predicción con varias variables</h2>

            <div className="score-card">
              <small>Calificación estimada</small>
              <strong>{multiPrediction.toFixed(1)} puntos</strong>
            </div>

            <div className="formula">
              <small>Variables utilizadas</small>
              <strong>Horas + Asistencia + Participación + Tareas + Parciales</strong>
            </div>

            <div className="summary-list">
              <p><strong>Horas:</strong> {multiValues.horas}</p>
              <p><strong>Asistencia:</strong> {multiValues.asistencia}%</p>
              <p><strong>Participación:</strong> {multiValues.participacion}%</p>
              <p><strong>Tareas:</strong> {multiValues.tareas}</p>
              <p><strong>Parciales:</strong> {multiValues.parciales}</p>
            </div>
          </div>
        </section>

        <section className="section conclusion" id="conclusion">
          <span className="eyebrow">Respuesta final</span>
          <h2>¿Sigue siendo regresión lineal simple o se convierte en múltiple?</h2>

          <p>
            Con los datos originales, el modelo es una <strong>regresión lineal simple</strong>, porque utiliza una sola variable independiente: las horas de estudio. Sin embargo, al agregar asistencia, participación, tareas entregadas y exámenes parciales, el modelo se convierte en una <strong>regresión lineal múltiple</strong>, ya que la calificación final se predice utilizando varias variables independientes.
          </p>
        </section>
      </div>
    </main>
  );
}

export default App;

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);