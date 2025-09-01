import { useState, useEffect } from 'react';
import { db } from './firebaseConfig.js';
import { doc, getDoc, collection, getDocs, updateDoc, query, where, addDoc, deleteDoc } from 'firebase/firestore';
import './App.css';

const workshopsData = [
  { date: '2025-09-04', topic: 'Inducción, seguridad y entrevista clínica', schedule: ['15:00-17:00', '17:00-19:00'] },
  { date: '2025-09-11', topic: 'Signos vitales y examen general', schedule: ['15:00-17:00', '17:00-19:00'] },
  { date: '2025-09-18', topic: 'Cabeza y cuello + ORL', schedule: ['15:00-17:00', '17:00-19:00'] },
  { date: '2025-09-25', topic: 'Cardiovascular', schedule: ['15:00-17:00', '17:00-19:00'] },
  { date: '2025-10-02', topic: 'Respiratorio', schedule: ['15:00-17:00', '17:00-19:00'] },
  { date: '2025-10-09', topic: 'Abdomen', schedule: ['15:00-17:00', '17:00-19:00'] },
  { date: '2025-10-16', topic: 'Neurológico', schedule: ['15:00-17:00', '17:00-19:00'] },
  { date: '2025-10-23', topic: 'Musculoesquelético', schedule: ['15:00-17:00', '17:00-19:00'] },
  { date: '2025-10-30', topic: 'Urogenital, mama y examen rectal', schedule: ['15:00-17:00', '17:00-19:00'] },
  { date: '2025-11-06', topic: 'Pediatría y obstetricia (intro)', schedule: ['15:00-17:00', '17:00-19:00'] },
];

const App = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    dni: '',
    phone: '',
    comments: '',
    date: '',
    schedule: '',
    topic: '',
  });

  const [formSubmitted, setFormSubmitted] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [slots, setSlots] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchEmail, setSearchEmail] = useState('');
  const [myInscriptions, setMyInscriptions] = useState([]);
  const [searchStatus, setSearchStatus] = useState('');

  const maxSlots = 5;

  const handleSearchInscriptions = async (e) => {
    e.preventDefault();
    setSearchStatus('Buscando...');
    try {
      const inscriptionsRef = collection(db, 'inscripciones');
      const q = query(inscriptionsRef, where('email', '==', searchEmail));
      const querySnapshot = await getDocs(q);
      const userInscriptions = [];
      querySnapshot.forEach((doc) => {
        userInscriptions.push({ id: doc.id, ...doc.data() });
      });
      setMyInscriptions(userInscriptions);
      setSearchStatus(userInscriptions.length > 0 ? '' : 'No se encontraron inscripciones');
    } catch (error) {
      console.error("Error al buscar inscripciones:", error);
      setSearchStatus('Error al buscar');
    }
  };

  const handleCancelInscription = async (id, workshopId) => {
    if (window.confirm("¿Estás seguro de que quieres anular tu inscripción?")) {
      try {
        const docRef = doc(db, 'cupos', workshopId);
        const docSnap = await getDoc(docRef);
        const currentSlots = docSnap.data().available;
        await updateDoc(docRef, { available: currentSlots + 1 });

        const inscriptionRef = doc(db, 'inscripciones', id);
        await deleteDoc(inscriptionRef);

        setMyInscriptions(myInscriptions.filter(inscription => inscription.id !== id));
        fetchSlots();

      } catch (error) {
        console.error("Error al anular la inscripción:", error);
      }
    }
  };

  const fetchSlots = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'cupos'));
      const slotsData = {};
      querySnapshot.forEach((doc) => {
        slotsData[doc.id] = doc.data().available;
      });
      setSlots(slotsData);
      setLoading(false);
      setError(null);
    } catch (err) {
      console.error("Error al conectar con el servidor", err);
      setError('Error al conectar con el servidor');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSlots();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleDateChange = (e) => {
    const selectedDate = e.target.value;
    const selectedWorkshop = workshopsData.find(ws => ws.date === selectedDate);
    setFormData({
      ...formData,
      date: selectedDate,
      topic: selectedWorkshop ? selectedWorkshop.topic : '',
      schedule: '',
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormSubmitted(true);
    setSubmitSuccess(false);

    const { date, schedule, topic, name, email, dni, phone, comments } = formData;
    const workshopId = `${date}_${schedule.replace(/:/g, '-')}_${topic.replace(/ /g, '_')}`;

    try {
      const docRef = doc(db, 'cupos', workshopId);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists() && docSnap.data().available > 0) {
        const currentSlots = docSnap.data().available;

        const q = query(collection(db, "inscripciones"), where("email", "==", email), where("workshopId", "==", workshopId));
        const querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
          setSubmitSuccess(false);
          alert("Ya estás inscrito en este taller.");
          return;
        }

        await updateDoc(docRef, { available: currentSlots - 1 });

        const inscriptionRef = collection(db, 'inscripciones');
        await addDoc(inscriptionRef, {
          name,
          email,
          dni,
          phone,
          comments,
          workshopId,
          date,
          schedule,
          topic,
        });

        setSubmitSuccess(true);
        fetchSlots();

      } else {
        alert("Lo sentimos, no hay cupos disponibles para este taller.");
      }
    } catch (error) {
      console.error("Error al enviar el formulario:", error);
      setSubmitSuccess(false);
    }
  };

  return (
    <div className="App">
      <div className="header-container">
        <h1>Inscripción a Talleres de Semiología</h1>
        <p>Centro de Simulación | Del 4 de septiembre al 6 de noviembre de 2025</p>
        <p><span><i className="fa-solid fa-users"></i> Cupo máximo: 5 personas por turno</span></p>
      </div>

      <div className="main-container">
        <aside className="aside-container">
          <div className="card my-inscriptions-card">
            <h2><i className="fa-solid fa-clipboard-list"></i> Mis inscripciones</h2>
            <p>Ingresa tu correo para ver o anular inscripciones</p>
            <form onSubmit={handleSearchInscriptions}>
              <div className="form-group search-group">
                <input
                  type="email"
                  id="check-email"
                  name="check-email"
                  value={searchEmail}
                  onChange={(e) => setSearchEmail(e.target.value)}
                  placeholder="tucorreo@unsa.edu.pe"
                  required
                />
                <button type="submit" className="btn secondary-btn">
                  <span><i className="fa-solid fa-magnifying-glass"></i> Buscar</span>
                </button>
              </div>
            </form>

            <div className="inscriptions-list">
              {searchStatus && <p>{searchStatus}</p>}
              {myInscriptions.length > 0 && (
                <div className="my-inscriptions-list">
                  {myInscriptions.map((inscription) => (
                    <div key={inscription.id} className="inscription-item">
                      <p><span><i className="fa-solid fa-user-check"></i> Inscripción:</span> {inscription.topic}</p>
                      <p><span><i className="fa-solid fa-calendar-alt"></i> Fecha:</span> {inscription.date}</p>
                      <p><span><i className="fa-solid fa-clock"></i> Horario:</span> {inscription.schedule}</p>
                      <button className="btn btn-small btn-cancel" onClick={() => handleCancelInscription(inscription.id, inscription.workshopId)}>
                        Cancelar
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </aside>

        <main className="form-container">
          <div className="card form-card">
            <h2><i className="fa-solid fa-user-plus"></i> Formulario de inscripción</h2>
            {formSubmitted && (
              <div className={`alert ${submitSuccess ? 'success' : 'error'}`}>
                {submitSuccess ? '¡Inscripción exitosa!' : 'Hubo un error al inscribirte. Por favor, inténtalo de nuevo.'}
              </div>
            )}
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="date">Fecha</label>
                <input
                  type="date"
                  id="date"
                  name="date"
                  value={formData.date}
                  onChange={handleDateChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="schedule">Horario</label>
                <select
                  id="schedule"
                  name="schedule"
                  value={formData.schedule}
                  onChange={handleChange}
                  required
                  disabled={!formData.date}
                >
                  <option value="">Selecciona un horario</option>
                  {formData.date &&
                    workshopsData.find(ws => ws.date === formData.date)?.schedule.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))
                  }
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="topic">Tema del taller</label>
                <input
                  type="text"
                  id="topic"
                  name="topic"
                  value={formData.topic}
                  readOnly
                />
              </div>

              <div className="form-group">
                <label htmlFor="name">Nombre completo</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="email">Correo institucional</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="dni">DNI</label>
                <input
                  type="text"
                  id="dni"
                  name="dni"
                  value={formData.dni}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="phone">Teléfono (opcional)</label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label htmlFor="comments">Observaciones (opcional)</label>
                <textarea
                  id="comments"
                  name="comments"
                  value={formData.comments}
                  onChange={handleChange}
                />
              </div>

              <button type="submit" className="btn primary-btn">
                <span><i className="fa-solid fa-user-plus"></i> Inscribirme</span>
              </button>
            </form>
          </div>
        </main>

        <div className="card cupos-card">
          <h2><i className="fa-solid fa-calendar-check"></i> Cupos disponibles</h2>
          <p>Consulta la disponibilidad por fecha y horario</p>
          {loading ? (
            <p className="loading">Cargando cupos...</p>
          ) : error ? (
            <p className="error-message">Error: {error}</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Tema</th>
                  <th>15:00-17:00</th>
                  <th>17:00-19:00</th>
                </tr>
              </thead>
              <tbody>
                {workshopsData.map((workshop, index) => (
                  <tr key={index}>
                    <td>{workshop.date}</td>
                    <td>{workshop.topic}</td>
                    <td>
                      <span className="slot-count">{slots[`${workshop.date}_15-00-17-00_${workshop.topic.replace(/ /g, '_')}`] !== undefined ? slots[`${workshop.date}_15-00-17-00_${workshop.topic.replace(/ /g, '_')}`] : maxSlots}/{maxSlots}</span>
                      <span className={`status ${((slots[`${workshop.date}_15-00-17-00_${workshop.topic.replace(/ /g, '_')}`] !== undefined ? slots[`${workshop.date}_15-00-17-00_${workshop.topic.replace(/ /g, '_')}`] : maxSlots) > 0 ? 'available' : 'not-available')}`}>{((slots[`${workshop.date}_15-00-17-00_${workshop.topic.replace(/ /g, '_')}`] !== undefined ? slots[`${workshop.date}_15-00-17-00_${workshop.topic.replace(/ /g, '_')}`] : maxSlots) > 0 ? '✅ Disponible' : 'Agotado')}</span>
                    </td>
                    <td>
                      <span className="slot-count">{slots[`${workshop.date}_17-00-19-00_${workshop.topic.replace(/ /g, '_')}`] !== undefined ? slots[`${workshop.date}_17-00-19-00_${workshop.topic.replace(/ /g, '_')}`] : maxSlots}/{maxSlots}</span>
                      <span className={`status ${((slots[`${workshop.date}_17-00-19-00_${workshop.topic.replace(/ /g, '_')}`] !== undefined ? slots[`${workshop.date}_17-00-19-00_${workshop.topic.replace(/ /g, '_')}`] : maxSlots) > 0 ? 'available' : 'not-available')}`}>{((slots[`${workshop.date}_17-00-19-00_${workshop.topic.replace(/ /g, '_')}`] !== undefined ? slots[`${workshop.date}_17-00-19-00_${workshop.topic.replace(/ /g, '_')}`] : maxSlots) > 0 ? '✅ Disponible' : 'Agotado')}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default App;