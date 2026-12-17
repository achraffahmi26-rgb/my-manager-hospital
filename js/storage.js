/**
 * Module de gestion LocalStorage pour le Système Hospitalier
 * Version corrigée et sécurisée
 */

class StorageManager {
    constructor() {
        this.prefix = 'hospital_';
        // Les pages doivent attendre storage.ready avant de lire les données,
        // sinon elles peuvent s'afficher avant la fin du chargement des exemples.
        this.ready = this.initializeData();
    }

    async initializeData() {
        const defaultData = {
            patients: [],
            doctors: [],
            appointments: [],
            medicaments: [],
            prescriptions: [],
            rooms: [],
            admissions: [],
            invoices: [],
            payments: [],
            counters: {
                patients: 1,
                doctors: 1,
                appointments: 1,
                medicaments: 1,
                prescriptions: 1,
                rooms: 1,
                admissions: 1,
                invoices: 1,
                payments: 1
            }
        };

        // Initialiser collections si absentes ou invalides
        Object.keys(defaultData).forEach(key => {
            const value = this.get(key);
            if (!value || (Array.isArray(defaultData[key]) && !Array.isArray(value))) {
                this.set(key, defaultData[key]);
            }
        });

        // Sécuriser counters (fusion au lieu d'écraser)
        const counters = this.get('counters') || {};
        this.set('counters', { ...defaultData.counters, ...counters });

        // Charger les données d'exemple seulement si LocalStorage est vide
        await this.loadSampleDataIfEmpty();

        this.migrateData();
        this.addDemoData();
    }

    // Normalise les anciens formats (données d'exemple / anciennes versions)
    // vers les champs attendus par les modules, sans perdre d'information.
    migrateData() {
        const appointments = this.get('appointments') || [];
        let changed = false;
        appointments.forEach(apt => {
            if (typeof apt.date === 'string' && apt.date.includes('T')) {
                const d = new Date(apt.date);
                if (!Number.isNaN(d.getTime())) {
                    apt.heure = apt.heure || d.toISOString().slice(11, 16);
                    apt.date = d.toISOString().slice(0, 10);
                    changed = true;
                }
            }
            if (!apt.heure) { apt.heure = '09:00'; changed = true; }
            if (!apt.duree) { apt.duree = 30; changed = true; }
        });
        if (changed) this.set('appointments', appointments);

        const invoices = this.get('invoices') || [];
        changed = false;
        const statutMap = { 'Payé': 'Payée', 'En attente': 'Non payée' };
        invoices.forEach(inv => {
            if (!inv.numeroFacture) { inv.numeroFacture = 'FACT-' + String(inv.id).padStart(4, '0'); changed = true; }
            if (!inv.dateFacture && inv.date) { inv.dateFacture = String(inv.date).slice(0, 10); changed = true; }
            if (typeof inv.totalGeneral !== 'number') { inv.totalGeneral = Number(inv.montantTotal) || 0; changed = true; }
            if (statutMap[inv.statut]) { inv.statut = statutMap[inv.statut]; changed = true; }
        });
        if (changed) this.set('invoices', invoices);

        const rooms = this.get('rooms') || [];
        changed = false;
        rooms.forEach(room => {
            if (room.statut === 'Occupé') { room.statut = 'Occupée'; changed = true; }
            if (typeof room.litsOccupes !== 'number') {
                room.litsOccupes = room.statut === 'Occupée' ? (Number(room.capacite) || 0) : 0;
                changed = true;
            }
        });
        rooms.forEach(room => {
            if (room.etage === undefined || room.etage === null || room.etage === '') {
                const first = String(room.numero || '').charAt(0);
                room.etage = /^[0-9]$/.test(first) ? Number(first) : 1;
                changed = true;
            }
            if (typeof room.prixParJour !== 'number') { room.prixParJour = Number(room.prixParJour) || 0; changed = true; }
        });
        if (changed) this.set('rooms', rooms);

        const doctors = this.get('doctors') || [];
        changed = false;
        doctors.forEach(doc => {
            if (!doc.horaireDebut || !doc.horaireFin) {
                const m = String(doc.horaires || '').match(/(\d{1,2})h(\d{2})?\s*-\s*(\d{1,2})h(\d{2})?/);
                doc.horaireDebut = doc.horaireDebut || (m ? m[1].padStart(2,'0') + ':' + (m[2] || '00') : '08:00');
                doc.horaireFin = doc.horaireFin || (m ? m[3].padStart(2,'0') + ':' + (m[4] || '00') : '18:00');
                changed = true;
            }
        });
        if (changed) this.set('doctors', doctors);

        const medicaments = this.get('medicaments') || [];
        changed = false;
        medicaments.forEach(med => {
            if (typeof med.prixUnitaire !== 'number') { med.prixUnitaire = Number(med.prix) || 0; changed = true; }
            if (typeof med.stockActuel !== 'number') { med.stockActuel = Number(med.stockActuel) || 0; changed = true; }
            if (typeof med.stockMinimum !== 'number') { med.stockMinimum = Number(med.stockMinimum) || 0; changed = true; }
        });
        if (changed) this.set('medicaments', medicaments);
    }

    async loadSampleDataIfEmpty() {
        try {
            // Vérifier si les données existent déjà
            const existingPatients = this.get('patients') || [];
            const existingDoctors = this.get('doctors') || [];
            const existingAppointments = this.get('appointments') || [];
            const existingMedicaments = this.get('medicaments') || [];
            const existingRooms = this.get('rooms') || [];
            const existingInvoices = this.get('invoices') || [];

            // Si aucune donnée n'existe, charger depuis le fichier JSON
            if (existingPatients.length === 0 && existingDoctors.length === 0) {
                const response = await fetch('./data/sample-data.json');
                if (response.ok) {
                    const sampleData = await response.json();

                    // Charger les données seulement si elles n'existent pas
                    if (existingPatients.length === 0 && sampleData.patients) {
                        this.set('patients', sampleData.patients);
                    }
                    if (existingDoctors.length === 0 && sampleData.doctors) {
                        this.set('doctors', sampleData.doctors);
                    }
                    if (existingAppointments.length === 0 && sampleData.appointments) {
                        this.set('appointments', sampleData.appointments);
                    }
                    if (existingMedicaments.length === 0 && sampleData.medicaments) {
                        this.set('medicaments', sampleData.medicaments);
                    }
                    if (existingRooms.length === 0 && sampleData.rooms) {
                        this.set('rooms', sampleData.rooms);
                    }
                    if (existingInvoices.length === 0 && sampleData.invoices) {
                        this.set('invoices', sampleData.invoices);
                    }

                    // Mettre à jour les compteurs
                    const counters = this.get('counters') || {};
                    if (sampleData.patients && sampleData.patients.length > 0) {
                        counters.patients = Math.max(...sampleData.patients.map(p => p.id)) + 1;
                    }
                    if (sampleData.doctors && sampleData.doctors.length > 0) {
                        counters.doctors = Math.max(...sampleData.doctors.map(d => d.id)) + 1;
                    }
                    if (sampleData.appointments && sampleData.appointments.length > 0) {
                        counters.appointments = Math.max(...sampleData.appointments.map(a => a.id)) + 1;
                    }
                    if (sampleData.medicaments && sampleData.medicaments.length > 0) {
                        counters.medicaments = Math.max(...sampleData.medicaments.map(m => m.id)) + 1;
                    }
                    if (sampleData.rooms && sampleData.rooms.length > 0) {
                        counters.rooms = Math.max(...sampleData.rooms.map(r => r.id)) + 1;
                    }
                    if (sampleData.invoices && sampleData.invoices.length > 0) {
                        counters.invoices = Math.max(...sampleData.invoices.map(i => i.id)) + 1;
                    }
                    this.set('counters', counters);

                    localStorage.setItem(this.prefix + 'seeded_v1', '1');
                    console.log('Sample data loaded successfully');
                } else {
                    console.warn('Could not load sample data from ./data/sample-data.json');
                }
            }
        } catch (error) {
            console.error('Error loading sample data:', error);
        }
    }

    addDemoData() {
        // Repli hors-ligne, une seule fois : ne pas ressusciter un patient
        // d'exemple après que l'utilisateur a vidé volontairement la liste.
        if (localStorage.getItem(this.prefix + 'seeded_v1')) return;
        if ((this.get('patients') || []).length === 0) {
            localStorage.setItem(this.prefix + 'seeded_v1', '1');
            this.set('patients', [
                {
                    id: this.getNextId('patients'),
                    nom: 'Dupont',
                    prenom: 'Jean',
                    age: 45,
                    sexe: 'M',
                    telephone: '0123456789',
                    email: 'jean.dupont@email.com',
                    adresse: 'Paris',
                    historiqueMedical: '',
                    dateCreation: new Date().toISOString()
                }
            ]);
        }
    }

    get(key) {
        try {
            const value = localStorage.getItem(this.prefix + key);
            return value ? JSON.parse(value) : null;
        } catch (e) {
            console.error(`Storage get error (${key})`, e);
            return null;
        }
    }

    set(key, value) {
        try {
            localStorage.setItem(this.prefix + key, JSON.stringify(value));
            return true;
        } catch (e) {
            console.error(`Storage set error (${key})`, e);
            return false;
        }
    }

    remove(key) {
        try {
            localStorage.removeItem(this.prefix + key);
            return true;
        } catch (e) {
            console.error(`Storage remove error (${key})`, e);
            return false;
        }
    }

    clear() {
        try {
            Object.keys(localStorage).forEach(k => {
                if (k.startsWith(this.prefix)) {
                    localStorage.removeItem(k);
                }
            });
            return true;
        } catch (e) {
            console.error('Storage clear error', e);
            return false;
        }
    }

    getNextId(collection) {
        const counters = this.get('counters') || {};
        const existingMax = (this.get(collection) || []).reduce(
            (max, item) => Math.max(max, Number(item && item.id) || 0), 0);
        const nextId = Math.max(counters[collection] || 1, existingMax + 1);
        counters[collection] = nextId + 1;
        this.set('counters', counters);
        return nextId;
    }

    add(collection, item) {
        try {
            const items = this.get(collection) || [];
            const newItem = {
                ...item,
                id: item.id || this.getNextId(collection),
                dateCreation: item.dateCreation || new Date().toISOString(),
                dateModification: new Date().toISOString()
            };
            items.push(newItem);
            this.set(collection, items);
            return newItem;
        } catch (e) {
            console.error(`Add error (${collection})`, e);
            return false;
        }
    }

    update(collection, id, updates) {
        try {
            const items = this.get(collection) || [];
            const index = items.findIndex(i => String(i.id) === String(id));
            if (index === -1) return false;

            items[index] = {
                ...items[index],
                ...updates,
                dateModification: new Date().toISOString()
            };
            this.set(collection, items);
            return items[index];
        } catch (e) {
            console.error(`Update error (${collection})`, e);
            return false;
        }
    }

    delete(collection, id) {
        try {
            const items = this.get(collection) || [];
            const remaining = items.filter(i => String(i.id) !== String(id));
            if (remaining.length === items.length) return false; // rien supprimé
            this.set(collection, remaining);
            return true;
        } catch (e) {
            console.error(`Delete error (${collection})`, e);
            return false;
        }
    }

    findById(collection, id) {
        const items = this.get(collection) || [];
        return items.find(i => String(i.id) === String(id)) || null;
    }

    search(collection, searchTerm, fields = []) {
        const term = (searchTerm || '').toLowerCase();
        const items = this.get(collection) || [];

        return items.filter(item => {
            const values = fields.length ? fields.map(f => item[f]) : Object.values(item);
            return values.some(v =>
                typeof v === 'string' && v.toLowerCase().includes(term)
            );
        });
    }

    exportData() {
        const collections = [
            'patients', 'doctors', 'appointments',
            'medicaments', 'prescriptions', 'rooms',
            'admissions', 'invoices', 'payments'
        ];

        const data = {};
        collections.forEach(c => data[c] = this.get(c) || []);
        return JSON.stringify(data, null, 2);
    }

    importData(jsonData) {
        try {
            const data = JSON.parse(jsonData);
            if (!data || typeof data !== 'object' || Array.isArray(data)) return false;
            const collections = [
                'patients', 'doctors', 'appointments', 'medicaments',
                'prescriptions', 'rooms', 'admissions', 'invoices', 'payments'
            ];
            // Validation complète avant toute écriture (import atomique).
            for (const key of Object.keys(data)) {
                if (!collections.includes(key)) return false;
                if (!Array.isArray(data[key])) return false;
                if (!data[key].every(item => item && typeof item === 'object' && !Array.isArray(item))) return false;
            }
            Object.keys(data).forEach(c => this.set(c, data[c]));
            this.migrateData();
            return true;
        } catch {
            return false;
        }
    }

    getStatistics() {
        const collections = [
            'patients', 'doctors', 'appointments',
            'medicaments', 'prescriptions', 'rooms',
            'admissions', 'invoices', 'payments'
        ];

        const stats = {};
        collections.forEach(c => stats[c] = (this.get(c) || []).length);
        return stats;
    }
}

const storage = new StorageManager();

if (typeof module !== 'undefined' && module.exports) {
    module.exports = StorageManager;
}
