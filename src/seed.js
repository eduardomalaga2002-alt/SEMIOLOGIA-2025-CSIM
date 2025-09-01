import admin from 'firebase-admin';
import { getFirestore } from 'firebase-admin/firestore';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const serviceAccount = require('./serviceAccount.json');

// Inicializa Firebase Admin con tus credenciales
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

// Inicializa Firestore
const db = getFirestore();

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

const maxSlots = 5;

const uploadData = async () => {
  const batch = db.batch();
  
  workshopsData.forEach(workshop => {
    workshop.schedule.forEach(schedule => {
      const workshopId = `${workshop.date}_${schedule.replace(/:/g, '-')}_${workshop.topic.replace(/ /g, '_')}`;
      const docRef = db.collection('cupos').doc(workshopId);
      batch.set(docRef, { available: maxSlots });
    });
  });

  try {
    await batch.commit();
    console.log("Datos subidos exitosamente a Firestore");
  } catch (error) {
    console.error("Error al subir los datos:", error);
  }
};

uploadData();