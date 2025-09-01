import admin from 'firebase-admin';
import { getFirestore } from 'firebase-admin/firestore';
import { createRequire } from 'module';
import fs from 'fs';

const require = createRequire(import.meta.url);
const serviceAccount = require('./serviceAccount.json');

// Inicializa Firebase Admin con tus credenciales
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

// Inicializa Firestore
const db = getFirestore();

const downloadData = async () => {
  try {
    const inscriptionsRef = db.collection('inscripciones');
    const snapshot = await inscriptionsRef.get();
    
    const inscriptions = [];
    snapshot.forEach(doc => {
      inscriptions.push(doc.data());
    });
    
    // Guarda los datos en un archivo JSON
    fs.writeFileSync('inscripciones.json', JSON.stringify(inscriptions, null, 2));
    
    console.log("Datos de inscritos descargados exitosamente a inscripciones.json");
    process.exit(0);
  } catch (error) {
    console.error("Error al descargar los datos:", error);
    process.exit(1);
  }
};

downloadData();